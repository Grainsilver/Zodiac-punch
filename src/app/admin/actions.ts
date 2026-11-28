"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authConfigured, getStaff, getSupabaseAuth } from "@/lib/supabase-auth";

export type LoginState = { error?: string };

const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
});

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!authConfigured()) return { error: "Admin login isn't configured yet (missing SUPABASE_PUBLISHABLE_KEY)." };

  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your email and password." };

  const supabase = await getSupabaseAuth();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  // Same message for wrong email or wrong password: don't reveal which accounts exist.
  if (error) return { error: "Incorrect email or password." };

  redirect("/admin");
}

export async function signOut() {
  if (authConfigured()) {
    const supabase = await getSupabaseAuth();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

const STATUSES = ["new", "contacted", "qualified", "closed"] as const;

export async function updateLeadStatus(leadId: string, status: string): Promise<{ ok: boolean; error?: string }> {
  const staff = await getStaff();
  if (!staff || staff.role === "viewer") return { ok: false, error: "You don't have permission to edit leads." };

  const parsed = z.object({ id: z.uuid(), status: z.enum(STATUSES) }).safeParse({ id: leadId, status });
  if (!parsed.success) return { ok: false, error: "Invalid update." };

  const supabase = await getSupabaseAuth();
  // RLS ("admins can update leads") is the real guard; the role check above just gives a nicer message.
  const { error } = await supabase.from("leads").update({ status: parsed.data.status }).eq("id", parsed.data.id);
  if (error) return { ok: false, error: "Couldn't save. Please try again." };

  revalidatePath("/admin");
  return { ok: true };
}