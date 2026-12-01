"use client";

import { useEffect, useState } from "react";

type Mode = "light" | "dark" | "system";
const KEY = "zp-theme";
const ORDER: Mode[] = ["system", "light", "dark"];
const LABEL: Record<Mode, string> = { system: "Auto", light: "Light", dark: "Dark" };

function Icon({ mode }: { mode: Mode }) {
  const common = { viewBox: "0 0 24 24", className: "size-5", fill: "none", stroke: "currentColor", strokeWidth: 2, "aria-hidden": true } as const;
  if (mode === "light")
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  if (mode === "dark")
    return (
      <svg {...common}>
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  );
}

function apply(mode: Mode) {
  const dark = mode === "system" ? !window.matchMedia("(prefers-color-scheme: light)").matches : mode === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("system");

  // Read the saved choice once we're in the browser.
  useEffect(() => {
    let saved: Mode = "system";
    try {
      saved = (localStorage.getItem(KEY) as Mode) || "system";
    } catch {
      /* storage blocked */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with browser storage after mount
    setMode(saved);
  }, []);

  // In Auto, follow the device when it switches between light and dark.
  useEffect(() => {
    if (mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => apply("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  const next = () => {
    const m = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
    setMode(m);
    try {
      localStorage.setItem(KEY, m);
    } catch {
      /* ignore */
    }
    apply(m);
  };

  return (
    <button
      type="button"
      onClick={next}
      title={`Theme: ${LABEL[mode]} (tap to change)`}
      aria-label={`Colour theme: ${LABEL[mode]}. Tap to change.`}
      className="flex size-10 items-center justify-center rounded-full border border-gold/60 text-gold transition hover:bg-gold hover:text-night"
    >
      <Icon mode={mode} />
    </button>
  );
}