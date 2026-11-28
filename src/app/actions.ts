"use server";

import { headers } from "next/headers";
import { leadSchema, type FormState } from "@/lib/lead-schema";
import { getSupabaseAdmin } from "@/lib/supabase-server";

// --- Basic rate limit -------------------------------------------------------
// In-memory, per server instance. Good enough for a demo; on Vercel each
// instance has its own memory, so swap for Upstash/Redis or a DB check in production.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

// --- n8n hand-off -----------------------------------------------------------
// The lead is already saved before this runs, so a slow or failed n8n call
// never loses data. n8n handles the emails, retries and error alerts.
async function notifyN8n(payload: Record<string, unknown>) {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": process.env.N8N_WEBHOOK_SECRET ?? "",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4000),
    });
  } catch (err) {
    console.error("[lead] n8n webhook failed", err);
  }
}

export async function submitLead(_prev: FormState, formData: FormData): Promise<FormState> {
  // 1. Honeypot: real people never fill the hidden "website" field.
  if (formData.get("website")) {
    return { status: "success", message: "Thanks, you're on the list." };
  }

  // 2. Rate limit by IP.
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return { status: "error", message: "Too many attempts. Please try again in a few minutes." };
  }

  // 3. Validate on the server. Never trust the browser's validation alone.
  const parsed = leadSchema.safeParse({
    category: formData.get("category"),
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    state: formData.get("state"),
    sign: formData.get("sign") || undefined,
    company: formData.get("company") || undefined,
    message: formData.get("message") || undefined,
    isAdult: formData.get("isAdult") ?? undefined,
    marketingConsent: formData.get("marketingConsent") ?? undefined,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      (fieldErrors[key] ??= []).push(issue.message);
    }
    const values: Record<string, string> = {};
    for (const k of ["fullName", "email", "state", "company", "message"]) {
      const v = formData.get(k);
      if (typeof v === "string") values[k] = v;
    }
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors, values };
  }

  const lead = parsed.data;
  const row = {
    category: lead.category,
    full_name: lead.fullName,
    email: lead.email,
    state: lead.state,
    zodiac_sign: lead.sign ?? null,
    company: lead.company ?? null,
    message: lead.message ?? null,
    marketing_consent: lead.marketingConsent,
    consent_at: lead.marketingConsent ? new Date().toISOString() : null,
    source: "website",
  };

  // 4. Save. Demo mode (no Supabase env vars) just logs.
  const supabase = getSupabaseAdmin();
  let leadId: string | null = null;

  if (supabase) {
    const { data, error } = await supabase.from("leads").insert(row).select("id").single();
    if (error) {
      // 23505 = unique violation: same email already signed up for this category.
      if (error.code === "23505") {
        return { status: "success", message: "You're already on the list. We'll be in touch." };
      }
      console.error("[lead] insert failed", error);
      return { status: "error", message: "Something went wrong. Please try again." };
    }
    leadId = data.id;
  } else {
    console.info("[lead] DEMO MODE, not saved:", row);
  }

  // 5. Hand off to automation.
  await notifyN8n({ event: "lead.created", lead_id: leadId, ...row });

  const messages = {
    waitlist: "You're on the list! Watch your inbox for launch news.",
    wholesale: "Thanks! The Zodiac Punch team will reach out about wholesale.",
    event: "Thanks! The team will get back to you about your event.",
  } as const;

  return { status: "success", message: messages[lead.category] };
}
