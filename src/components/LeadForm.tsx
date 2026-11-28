"use client";

import { useActionState, useState } from "react";
import { submitLead } from "@/app/actions";
import { LEAD_CATEGORIES, type FormState, type LeadCategory } from "@/lib/lead-schema";
import { US_STATES } from "@/lib/us-states";
import { SIGNS, type ZodiacSign } from "@/lib/zodiac";

const TABS: Record<LeadCategory, { label: string; blurb: string; cta: string }> = {
  waitlist: { label: "Launch waitlist", blurb: "Be first to know when Zodiac Punch launches in 2027.", cta: "Join the waitlist" },
  wholesale: { label: "Wholesale & retail", blurb: "Bars, restaurants, retailers and distributors: tell us about your business.", cta: "Send wholesale enquiry" },
  event: { label: "Events", blurb: "Planning an event or promotion? Let's talk.", cta: "Send event enquiry" },
};

const initial: FormState = { status: "idle" };

const field =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base text-white placeholder:text-white/40 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30 aria-[invalid=true]:border-rose-400";

function Err({ id, msgs }: { id: string; msgs?: string[] }) {
  if (!msgs?.length) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-rose-300">
      {msgs[0]}
    </p>
  );
}

export function LeadForm({ sign, onSignChange }: { sign: ZodiacSign; onSignChange: (slug: string) => void }) {
  const [category, setCategory] = useState<LeadCategory>("waitlist");
  const [state, action, pending] = useActionState(submitLead, initial);
  const fe = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const tab = TABS[category];

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-3xl border border-gold/30 bg-ink p-10 text-center">
        <p className="font-display text-5xl text-gold">✦</p>
        <h3 className="mt-4 font-display text-3xl">{state.message}</h3>
        <p className="mt-3 text-mist">A confirmation email is on its way.</p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-ink/80 p-6 shadow-2xl backdrop-blur sm:p-10">
      <div role="tablist" aria-label="Enquiry type" className="flex flex-wrap gap-2">
        {LEAD_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={category === c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              category === c ? "bg-gold text-night" : "border border-white/15 text-mist hover:border-white/40 hover:text-white"
            }`}
          >
            {TABS[c].label}
          </button>
        ))}
      </div>
      <p className="mt-5 text-mist">{tab.blurb}</p>

      <form action={action} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
        <input type="hidden" name="category" value={category} />
        {/* Honeypot: hidden from people and screen readers, bots fill it in. */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>
            Website <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div>
          <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium">Full name</label>
          <input id="fullName" name="fullName" defaultValue={v.fullName} required autoComplete="name" className={field}
            aria-invalid={!!fe.fullName} aria-describedby="fullName-err" />
          <Err id="fullName-err" msgs={fe.fullName} />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
          <input id="email" name="email" type="email" defaultValue={v.email} required autoComplete="email" inputMode="email" className={field}
            aria-invalid={!!fe.email} aria-describedby="email-err" />
          <Err id="email-err" msgs={fe.email} />
        </div>

        <div>
          <label htmlFor="state" className="mb-1.5 block text-sm font-medium">State</label>
          <select id="state" name="state" required defaultValue={v.state ?? ""} className={field}
            aria-invalid={!!fe.state} aria-describedby="state-err">
            <option value="" disabled>Choose…</option>
            {US_STATES.map((s) => (
              <option key={s} value={s} className="bg-ink">{s}</option>
            ))}
          </select>
          <Err id="state-err" msgs={fe.state} />
        </div>

        <div>
          <label htmlFor="sign" className="mb-1.5 block text-sm font-medium">Your sign <span className="text-white/40">(optional)</span></label>
          <select id="sign" name="sign" key={sign.slug} defaultValue={sign.slug} onChange={(e) => onSignChange(e.target.value)} className={field}>
            {SIGNS.map((s) => (
              <option key={s.slug} value={s.slug} className="bg-ink">{s.name}</option>
            ))}
          </select>
        </div>

        {category !== "waitlist" && (
          <>
            <div className="sm:col-span-2">
              <label htmlFor="company" className="mb-1.5 block text-sm font-medium">
                {category === "wholesale" ? "Business name" : "Event or organisation"}
              </label>
              <input id="company" name="company" defaultValue={v.company} autoComplete="organization" className={field}
                aria-invalid={!!fe.company} aria-describedby="company-err" />
              <Err id="company-err" msgs={fe.company} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className="mb-1.5 block text-sm font-medium">
                {category === "wholesale" ? "Tell us about your business" : "Event details"} <span className="text-white/40">(optional)</span>
              </label>
              <textarea id="message" name="message" defaultValue={v.message} rows={4} maxLength={2000} className={field} />
            </div>
          </>
        )}

        <div className="space-y-3 sm:col-span-2">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="isAdult" required className="mt-0.5 size-5 accent-[#e0b04f]"
              aria-invalid={!!fe.isAdult} aria-describedby="isAdult-err" />
            <span>I confirm I am 21 or older.</span>
          </label>
          <Err id="isAdult-err" msgs={fe.isAdult} />
          <label className="flex items-start gap-3 text-sm text-mist">
            <input type="checkbox" name="marketingConsent" className="mt-0.5 size-5 accent-[#e0b04f]" />
            <span>Send me Zodiac Punch news and launch updates by email. Unsubscribe any time.</span>
          </label>
        </div>

        {state.status === "error" && state.message && (
          <p role="alert" className="text-sm text-rose-300 sm:col-span-2">{state.message}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-gold px-8 py-4 font-semibold text-night transition hover:bg-gold-soft disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
        >
          {pending ? "Sending…" : tab.cta}
        </button>
        <p className="text-xs text-white/40 sm:col-span-2">
          We only use your details to respond and, if you opt in, to send updates. See our privacy policy.
        </p>
      </form>
    </div>
  );
}
