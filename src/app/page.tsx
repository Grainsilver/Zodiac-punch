import { AgeGate } from "@/components/AgeGate";
import { Experience } from "@/components/Experience";
import { getSupabaseAdmin } from "@/lib/supabase-server";
import { cacheLife } from "next/cache";

// Cached so the page stays fast; the waitlist counter refreshes about once a minute.
async function getWaitlistCount(): Promise<number | null> {
  "use cache";
  cacheLife("minutes");
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;
  const { count, error } = await supabase
    .from("leads")
    .select("id", { count: "exact", head: true })
        .eq("category", "waitlist")
    .neq("source", "sample");
  return error ? null : count;
}

// Facts taken from zodiacpunchllc.com (Nov 2026).
// Facts from zodiacpunchllc.com and the official launch can design (Nov 2026).
const FACTS = [
  { k: "Style", v: "Tequila-based punch cocktail" },
  { k: "Strength", v: "7.5% ABV / 15 proof" },
  { k: "Format", v: "12 oz (355 ml) can" },
  { k: "Flavor", v: "One flavor for all 12 signs" },
];

export default async function Home() {
  const waitlistCount = await getWaitlistCount();

  return (
    <>
      <AgeGate />

      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/5 bg-night/70 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4" aria-label="Main">
          <a href="#" className="font-display text-xl tracking-wide">
            Zodiac <span className="text-gold">Punch</span>
          </a>
          <div className="flex items-center gap-6 text-sm">
            <a href="#signs" className="hidden text-mist hover:text-white sm:inline">Signs</a>
            <a href="#story" className="hidden text-mist hover:text-white sm:inline">Story</a>
            <a href="#wholesale" className="hidden text-mist hover:text-white sm:inline">Wholesale</a>
            <a href="#join" className="rounded-full border border-gold/60 px-4 py-2 text-gold hover:bg-gold hover:text-night">
              Waitlist
            </a>
          </div>
        </nav>
      </header>

      <main>
        <Experience waitlistCount={waitlistCount}>
          {/* FACTS */}
          <section aria-label="Product facts" className="py-16">
            <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 px-0 md:grid-cols-4">
              {FACTS.map((f) => (
                <div key={f.k} className="bg-night p-6 sm:p-8">
                  <dt className="text-xs uppercase tracking-[0.25em] text-gold">{f.k}</dt>
                  <dd className="mt-2 font-display text-xl sm:text-2xl">{f.v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* STORY + AWARD */}
          <section id="story" className="scroll-mt-20 py-20">
            <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-gold">Our story</p>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl">Drink your sign. Experience the zodiac.</h2>
                <p className="mt-5 text-mist">
                  Zodiac Punch was founded by Kellee Finley and Demaris Finley in Franklin, Indiana. {/* TODO: replace with founder-approved story */}
                  The founder&apos;s story goes here once approved.
                </p>
              </div>
              <figure className="rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/15 to-transparent p-10 text-center">
                <p className="font-display text-6xl text-gold" aria-hidden>✦</p>
                <blockquote className="mt-4 font-display text-2xl sm:text-3xl">Best Emerging Tequila Cocktail Brand, USA 2026</blockquote>
                <figcaption className="mt-3 text-sm text-mist">LUXlife Barrel &amp; Bottle Awards</figcaption>
              </figure>
            </div>
          </section>

          {/* WHOLESALE */}
          <section id="wholesale" className="scroll-mt-20 py-20">
            <div className="mx-auto max-w-6xl px-6">
              <div className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-white/10 bg-ink p-8 sm:p-12 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <p className="text-sm uppercase tracking-[0.3em] text-gold">For bars, retailers &amp; distributors</p>
                  <h2 className="mt-3 font-display text-3xl sm:text-4xl">Bring Zodiac Punch to your shelves</h2>
                  <p className="mt-4 text-mist">Twelve signs means twelve reasons to pick one up. Tell us about your business.</p>
                </div>
                <a href="#join" className="shrink-0 rounded-full bg-gold px-7 py-3.5 font-semibold text-night hover:bg-gold-soft">
                  Wholesale enquiry
                </a>
              </div>
            </div>
          </section>
        </Experience>
      </main>

      <footer className="border-t border-white/5 py-12 text-sm text-white/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 md:flex-row md:justify-between">
          <div>
            <p className="font-display text-lg text-white">Zodiac <span className="text-gold">Punch</span></p>
            <p className="mt-2">For adults 21+. Please drink responsibly.</p>
          </div>
          <div className="md:text-right">
            <p>
              <a href="#" className="hover:text-white">Privacy policy</a> · <a href="#" className="hover:text-white">Terms</a>
            </p>
            <p className="mt-2 max-w-md text-xs text-white/40">
              Unofficial design prototype with placeholder artwork. Not yet approved by Zodiac Punch LLC. No products are sold on this site.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
