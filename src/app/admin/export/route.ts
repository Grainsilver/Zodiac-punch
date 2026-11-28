import { type NextRequest } from "next/server";
import { getStaff, getSupabaseAuth } from "@/lib/supabase-auth";
import { leadsQuery, parseFilters, type Lead } from "@/lib/leads-query";

// CSV export of the currently filtered leads. Runs as the signed-in user, so RLS applies.
export async function GET(request: NextRequest) {
  const staff = await getStaff();
  if (!staff) return new Response("Unauthorized", { status: 401 });

  const filters = parseFilters(Object.fromEntries(request.nextUrl.searchParams));
  const supabase = await getSupabaseAuth();
  const { data, error } = await leadsQuery(supabase, filters).limit(10000).returns<Lead[]>();
  if (error) return new Response("Export failed", { status: 500 });

  const cols: (keyof Lead)[] = [
    "created_at", "category", "status", "full_name", "email", "state",
    "zodiac_sign", "company", "message", "marketing_consent",
  ];

  // Quote every cell, and neutralise values Excel would run as formulas (CSV injection).
  const cell = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };

  const csv = [cols.join(","), ...(data ?? []).map((row) => cols.map((c) => cell(row[c])).join(","))].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);

  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="zodiac-punch-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}