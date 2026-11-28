import { Suspense } from "react";
import { getStaff, getSupabaseAuth } from "@/lib/supabase-auth";
import { filtersToSearch, leadsQuery, parseFilters, LEAD_STATUSES, type Lead, type LeadFilters } from "@/lib/leads-query";
import { LEAD_CATEGORIES } from "@/lib/lead-schema";
import { US_STATES } from "@/lib/us-states";
import { SIGNS, glyph } from "@/lib/zodiac";
import { signOut } from "./actions";
import { StatusSelect } from "./StatusSelect";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const CATEGORY_LABEL: Record<string, string> = { waitlist: "Waitlist", wholesale: "Wholesale", event: "Event" };

export default function AdminPage(props: Props) {
  // Everything below reads cookies (the login session), so it renders per request inside Suspense.
  return (
    <Suspense fallback={<p className="p-10 text-mist">Loading dashboard…</p>}>
      <Dashboard {...props} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: Props) {
  const staff = await getStaff();
  if (!staff) {
    return (
      <main className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <h1 className="font-display text-3xl">No admin access</h1>
          <p className="mt-3 text-mist">This account isn&apos;t set up as a Zodiac Punch team member.</p>
          <form action={signOut} className="mt-6">
            <button className="rounded-full border border-white/20 px-6 py-3 hover:border-white/50">Sign out</button>
          </form>
        </div>
      </main>
    );
  }

  const filters = parseFilters(await searchParams);
  const supabase = await getSupabaseAuth();

  const [{ data: all }, { data: leads, error }] = await Promise.all([
    supabase.from("leads").select("category,status,state,zodiac_sign,created_at").limit(10000),
    leadsQuery(supabase, filters).limit(200).returns<Lead[]>(),
  ]);

  const rows = all ?? [];
  const weekAgo = sevenDaysAgo();
  const count = (fn: (r: (typeof rows)[number]) => boolean) => rows.filter(fn).length;
  const tally = (key: "state" | "zodiac_sign") =>
    rows.reduce<Record<string, number>>((acc, r) => {
      const k = r[key];
      if (k) acc[k] = (acc[k] ?? 0) + 1;
      return acc;
    }, {});

  const byState = Object.entries(tally("state")).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const signTally = tally("zodiac_sign");
  const bySign = SIGNS.map((s) => [s, signTally[s.slug] ?? 0] as const);

  const tiles = [
    { label: "Total leads", value: rows.length },
    { label: "Waitlist", value: count((r) => r.category === "waitlist") },
    { label: "Wholesale", value: count((r) => r.category === "wholesale"), highlight: true },
    { label: "Events", value: count((r) => r.category === "event") },
    { label: "Need follow-up", value: count((r) => r.status === "new" && r.category !== "waitlist") },
    { label: "Last 7 days", value: count((r) => new Date(r.created_at).getTime() > weekAgo) },
  ];

  const canEdit = staff.role !== "viewer";
  const qs = filtersToSearch(filters);

  return (
    <>
      <header className="border-b border-white/5 bg-ink/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <p className="font-display text-xl">
            Zodiac <span className="text-gold">Punch</span> <span className="ml-2 text-sm text-mist">Admin</span>
          </p>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-mist sm:inline">{staff.email} · <span className="capitalize">{staff.role}</span></span>
            <form action={signOut}>
              <button className="rounded-full border border-white/20 px-4 py-2 hover:border-white/50">Sign out</button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        {/* OVERVIEW */}
        <section aria-label="Overview" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {tiles.map((t) => (
            <div key={t.label} className={`rounded-2xl border p-5 ${t.highlight ? "border-gold/40 bg-gold/5" : "border-white/10 bg-ink"}`}>
              <p className="text-xs uppercase tracking-widest text-mist">{t.label}</p>
              <p className="mt-2 font-display text-4xl tabular-nums">{t.value.toLocaleString()}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <BarList title="Leads by state (top 8)" items={byState.map(([k, v]) => ({ label: k, value: v }))} empty="No leads yet" />
          <BarList
            title="Leads by zodiac sign"
            items={bySign.map(([s, v]) => ({ label: `${glyph(s)} ${s.name}`, value: v }))}
            empty="No signs recorded yet"
          />
        </section>

        {/* FILTERS: a plain GET form, so filters live in the URL and can be bookmarked */}
        <section aria-label="Leads" className="rounded-3xl border border-white/10 bg-ink">
          <form className="flex flex-wrap items-end gap-3 border-b border-white/5 p-5">
            <Field label="Search">
              <input name="q" defaultValue={filters.q} placeholder="Name, email or business" className={ctl + " w-56"} />
            </Field>
            <Field label="Type">
              <Select name="category" value={filters.category} options={LEAD_CATEGORIES.map((c) => [c, CATEGORY_LABEL[c]])} />
            </Field>
            <Field label="Status">
              <Select name="status" value={filters.status} options={LEAD_STATUSES.map((s) => [s, s[0].toUpperCase() + s.slice(1)])} />
            </Field>
            <Field label="State">
              <Select name="state" value={filters.state} options={US_STATES.map((s) => [s, s])} />
            </Field>
            <button className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-night hover:bg-gold-soft">Apply</button>
            <a href="/admin" className="px-2 py-2.5 text-sm text-mist hover:text-white">Clear</a>
            <a href={`/admin/export${qs}`} className="ml-auto rounded-full border border-white/20 px-5 py-2.5 text-sm hover:border-white/50">
              Export CSV
            </a>
          </form>

          {error ? (
            <p className="p-6 text-rose-300">Couldn&apos;t load leads. Please refresh.</p>
          ) : !leads?.length ? (
            <p className="p-10 text-center text-mist">{qs ? "No leads match these filters." : "No leads yet. They'll appear here as people sign up."}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <caption className="sr-only">Leads, newest first</caption>
                <thead className="text-xs uppercase tracking-wider text-mist">
                  <tr className="border-b border-white/5">
                    {["Date", "Name", "Type", "State", "Sign", "Business / event", "Message", "Opt-in", "Status"].map((h) => (
                      <th key={h} scope="col" className="px-5 py-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leads.map((l) => (
                    <tr key={l.id} className="border-b border-white/5 align-top hover:bg-white/[0.02]">
                      <td className="whitespace-nowrap px-5 py-4 text-mist">
                        {new Date(l.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium">{l.full_name}</p>
                        <a href={`mailto:${l.email}`} className="text-mist hover:text-gold">{l.email}</a>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs ${l.category === "wholesale" ? "bg-gold/15 text-gold" : "bg-white/5 text-mist"}`}>
                          {CATEGORY_LABEL[l.category] ?? l.category}
                        </span>
                      </td>
                      <td className="px-5 py-4">{l.state}</td>
                      <td className="px-5 py-4 capitalize">{l.zodiac_sign ?? "-"}</td>
                      <td className="px-5 py-4">{l.company ?? "-"}</td>
                      <td className="max-w-[240px] px-5 py-4 text-mist">
                        <p className="line-clamp-2" title={l.message ?? undefined}>{l.message ?? "-"}</p>
                      </td>
                      <td className="px-5 py-4">{l.marketing_consent ? "Yes" : "No"}</td>
                      <td className="px-5 py-4">
                        <StatusSelect id={l.id} status={l.status} canEdit={canEdit} name={l.full_name} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {leads.length === 200 && <p className="p-4 text-xs text-mist">Showing the newest 200. Use filters or export to see more.</p>}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

// Runs per request (this component is dynamic, inside Suspense), so the clock is read at request time.
function sevenDaysAgo() {
  return Date.now() - 7 * 24 * 60 * 60 * 1000;
}

const ctl = "rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-gold";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-mist">
      {label}
      {children}
    </label>
  );
}

function Select({ name, value, options }: { name: keyof LeadFilters; value?: string; options: (readonly [string, string])[] }) {
  return (
    <select name={name} defaultValue={value ?? ""} className={ctl}>
      <option value="" className="bg-ink">All</option>
      {options.map(([v, l]) => (
        <option key={v} value={v} className="bg-ink">{l}</option>
      ))}
    </select>
  );
}

// Single-series horizontal bars: one colour, value printed beside each bar, hover title for exact counts.
function BarList({ title, items, empty }: { title: string; items: { label: string; value: number }[]; empty: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const hasData = items.some((i) => i.value > 0);
  return (
    <div className="rounded-3xl border border-white/10 bg-ink p-6">
      <h2 className="font-display text-xl">{title}</h2>
      {!hasData ? (
        <p className="mt-6 text-sm text-mist">{empty}</p>
      ) : (
        <ul className="mt-5 space-y-2.5">
          {items.map((i) => (
            <li key={i.label} className="grid grid-cols-[110px_1fr_40px] items-center gap-3 text-sm" title={`${i.label}: ${i.value}`}>
              <span className="truncate text-mist">{i.label}</span>
              <span className="h-2.5 rounded-r bg-white/5">
                <span className="block h-full rounded-r bg-gold" style={{ width: `${(i.value / max) * 100}%` }} />
              </span>
              <span className="text-right tabular-nums">{i.value}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}