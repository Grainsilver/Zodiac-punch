import type { SupabaseClient } from "@supabase/supabase-js";
import { LEAD_CATEGORIES } from "./lead-schema";
import { US_STATES } from "./us-states";

export const LEAD_STATUSES = ["new", "contacted", "qualified", "closed"] as const;

export type LeadFilters = {
  category?: (typeof LEAD_CATEGORIES)[number];
  status?: (typeof LEAD_STATUSES)[number];
  state?: string;
  q?: string;
};

export type Lead = {
  id: string;
  category: string;
  full_name: string;
  email: string;
  state: string;
  zodiac_sign: string | null;
  company: string | null;
  message: string | null;
  marketing_consent: boolean;
  status: string;
  created_at: string;
};

const pick = <T extends string>(v: unknown, allowed: readonly T[]): T | undefined =>
  typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as T) : undefined;

// Turn untrusted URL params into safe, known values. Anything unexpected is dropped.
export function parseFilters(params: Record<string, string | string[] | undefined>): LeadFilters {
  const one = (k: string) => (Array.isArray(params[k]) ? params[k]![0] : params[k]);
  // Remove characters that have meaning in Supabase's filter syntax.
  const q = one("q")?.replace(/[,()*%\\:"]/g, " ").trim().slice(0, 80);
  return {
    category: pick(one("category"), LEAD_CATEGORIES),
    status: pick(one("status"), LEAD_STATUSES),
    state: pick(one("state"), US_STATES),
    q: q || undefined,
  };
}

export function leadsQuery(supabase: SupabaseClient, f: LeadFilters, columns = "*") {
  let query = supabase.from("leads").select(columns).order("created_at", { ascending: false });
  if (f.category) query = query.eq("category", f.category);
  if (f.status) query = query.eq("status", f.status);
  if (f.state) query = query.eq("state", f.state);
  if (f.q) query = query.or(`full_name.ilike.%${f.q}%,email.ilike.%${f.q}%,company.ilike.%${f.q}%`);
  return query;
}

export function filtersToSearch(f: LeadFilters): string {
  const p = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v && p.set(k, v));
  const s = p.toString();
  return s ? `?${s}` : "";
}