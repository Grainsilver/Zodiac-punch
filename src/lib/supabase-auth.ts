import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

// Supabase client that acts AS THE LOGGED-IN ADMIN (publishable key + session cookie).
// Unlike the service-role client, every query here goes through Row Level Security,
// so the database itself decides what this user may read or change.
export function authConfigured(): boolean {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
}

export async function getSupabaseAuth() {
  const cookieStore = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: cookies are read-only there.
          // The proxy refreshes the session instead, so this is safe to ignore.
        }
      },
    },
  });
}

export type StaffUser = { id: string; email: string; role: "owner" | "admin" | "viewer" };

// Returns the signed-in staff member, or null if not signed in / not staff.
export async function getStaff(): Promise<StaffUser | null> {
  // Always decide at request time. Without this, a build with no env vars would
  // bake "no access" into a static page.
  await connection();
  if (!authConfigured()) return null;
  const supabase = await getSupabaseAuth();
  const { data } = await supabase.auth.getUser(); // verified with Supabase, not just read from the cookie
  if (!data.user) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!profile) return null;
  return { id: data.user.id, email: data.user.email ?? "", role: profile.role };
}