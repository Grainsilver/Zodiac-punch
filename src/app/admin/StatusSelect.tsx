"use client";

import { useState, useTransition } from "react";
import { updateLeadStatus } from "./actions";
import { LEAD_STATUSES } from "@/lib/leads-query";

const tone: Record<string, string> = {
  new: "border-gold/50 text-gold",
  contacted: "border-sky-400/40 text-sky-300",
  qualified: "border-emerald-400/40 text-emerald-300",
  closed: "border-white/15 text-white/50",
};

export function StatusSelect({ id, status, canEdit, name }: { id: string; status: string; canEdit: boolean; name: string }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div>
      <select
        aria-label={`Status for ${name}`}
        value={value}
        disabled={!canEdit || pending}
        onChange={(e) => {
          const next = e.target.value;
          const prev = value;
          setValue(next); // optimistic
          setError(null);
          start(async () => {
            const res = await updateLeadStatus(id, next);
            if (!res.ok) {
              setValue(prev);
              setError(res.error ?? "Failed");
            }
          });
        }}
        className={`rounded-full border bg-transparent px-3 py-1 text-xs font-medium capitalize outline-none focus:ring-2 focus:ring-gold/40 disabled:opacity-70 ${tone[value]}`}
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s} className="bg-ink text-white">{s}</option>
        ))}
      </select>
      {error && <p role="alert" className="mt-1 text-xs text-rose-300">{error}</p>}
    </div>
  );
}