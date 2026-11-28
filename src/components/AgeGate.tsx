"use client";

import { useEffect, useState } from "react";

const KEY = "zp-age-ok";

// Simple 21+ gate. Remembered per browser for convenience.
// Note: this is an age *affirmation*, not legal age verification; required for
// any real sales flow is a separate decision for the business.
export function AgeGate() {
  const [state, setState] = useState<"checking" | "ask" | "denied" | "ok">("checking");

  useEffect(() => {
    let ok = false;
    try {
      ok = localStorage.getItem(KEY) === "1";
    } catch {
      /* storage blocked: just ask */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage after mount
    setState(ok ? "ok" : "ask");
  }, []);

  useEffect(() => {
    document.body.style.overflow = state === "ask" || state === "denied" ? "hidden" : "";
  }, [state]);

  if (state === "ok") return null;

  const confirm = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    setState("ok");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-title"
      className="fixed inset-0 z-50 grid place-items-center bg-night/95 px-6 backdrop-blur"
    >
      {state !== "checking" && (
        <div className="w-full max-w-md rounded-3xl border border-gold/30 bg-ink p-8 text-center shadow-2xl">
          <p className="font-display text-3xl text-gold">✦</p>
          {state === "ask" ? (
            <>
              <h2 id="age-title" className="mt-3 font-display text-3xl">
                Are you 21 or older?
              </h2>
              <p className="mt-3 text-sm text-mist">
                Zodiac Punch is an alcoholic beverage. You must be of legal drinking age to enter.
              </p>
              <div className="mt-8 flex gap-3">
                <button
                  onClick={confirm}
                  autoFocus
                  className="flex-1 rounded-full bg-gold px-6 py-3 font-semibold text-night transition hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  Yes, I&apos;m 21+
                </button>
                <button
                  onClick={() => setState("denied")}
                  className="flex-1 rounded-full border border-white/20 px-6 py-3 transition hover:border-white/50"
                >
                  No
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 id="age-title" className="mt-3 font-display text-3xl">
                Come back when the stars align
              </h2>
              <p className="mt-3 text-sm text-mist">You must be 21 or older to visit this site.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
