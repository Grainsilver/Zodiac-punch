"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import { getSign, glyph } from "@/lib/zodiac";
import { CanFallback } from "./CanFallback";
import { LeadForm } from "./LeadForm";
import { ZodiacWheel } from "./ZodiacWheel";

// Three.js only loads in the browser, and only when we actually use it.
const CanScene = dynamic(() => import("./CanScene"), { ssr: false });

function use3D(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection must run in the browser
    setOk(webgl && !reduced);
  }, []);
  return ok;
}

export function Experience({ children, waitlistCount }: { children: ReactNode; waitlistCount: number | null }) {
  const [slug, setSlug] = useState("leo");
  const sign = getSign(slug);
  const show3D = use3D();

  const pick = (s: string) => setSlug(s);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(60% 50% at 70% 45%, #d4761c55, transparent 70%)" }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-6 pb-16 pt-28 md:grid-cols-2 md:pt-32">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-gold">Tequila punch cocktail &middot; Launching 2027</p>
            <h1 className="mt-5 font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              Sip the <em className="text-gold">stars.</em>
            </h1>
            <p className="mt-6 max-w-md text-lg text-mist">
              Your sign. Your vibe. Your punch. One tequila-based punch cocktail, one can, one flavor, made for all 12 signs.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#join" className="rounded-full bg-gold px-7 py-3.5 font-semibold text-night transition hover:bg-gold-soft">
                Join the waitlist
              </a>
              <a href="#signs" className="rounded-full border border-white/20 px-7 py-3.5 transition hover:border-white/60">
                Find your sign
              </a>
            </div>
            {waitlistCount !== null && waitlistCount > 0 && (
              <p className="mt-6 text-sm text-mist">
                <span className="font-semibold text-white">{waitlistCount.toLocaleString()}</span>{" "}
                {waitlistCount === 1 ? "person is" : "people are"} already on the waitlist
              </p>
            )}
          </div>

          <div className="relative h-[440px] pb-10 sm:h-[540px]">
            {show3D ? <CanScene /> : <CanFallback />}
                        {show3D && (
              <p className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/40 px-3 py-1 text-[11px] uppercase tracking-widest text-white/60">
                Drag to spin the can
              </p>
            )}
          </div>
        </div>
      </section>

      {/* SIGN PICKER */}
      <section id="signs" className="scroll-mt-20 border-y border-white/5 bg-ink/60 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-gold">Drink your sign</p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl">One can for all 12 signs</h2>
            </div>
            <p className="max-w-sm text-mist">
              One design. One can. One flavor. One experience. Find your sign on the wheel, share it, and join the waitlist.
            </p>
          </div>

          <ZodiacWheel sign={sign} onPick={pick} />
        </div>
      </section>

      {children}

      {/* JOIN */}
      <section id="join" className="scroll-mt-20 py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-gold">Be first</p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl">The stars are aligning for 2027</h2>
            <p className="mt-5 text-mist">
              Join the waitlist for launch news, or reach out about stocking Zodiac Punch or bringing it to your event.
            </p>
            <div className="mt-8 flex items-center gap-4 rounded-2xl border border-white/10 p-4">
              <span className="text-4xl text-gold">{glyph(sign)}</span>
              <div>
                <p className="text-sm text-white/50">Your sign</p>
                <p className="font-display text-xl">{sign.name}</p>
              </div>
            </div>
          </div>
          <LeadForm sign={sign} onSignChange={pick} />
        </div>
      </section>
    </>
  );
}
