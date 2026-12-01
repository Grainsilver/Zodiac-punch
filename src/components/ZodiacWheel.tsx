"use client";

import { useState, type KeyboardEvent } from "react";
import { SIGNS, glyph, type ZodiacSign } from "@/lib/zodiac";

// A zodiac wheel inspired by the one on the Zodiac Punch can.
// Tapping a sign turns the wheel so that sign sits at the top, and shows a shareable card.

const C = 200;          // centre of the 400x400 viewBox
const R_OUT = 192;
const R_IN = 112;
const R_GLYPH = 152;

const hue = (i: number) => `hsl(${(i * 30) % 360} 78% 52%)`;

// Round to 2 decimals so the server and the browser produce identical numbers (avoids hydration warnings).
const r2 = (n: number) => Math.round(n * 100) / 100;

function polar(r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r2(C + r * Math.cos(a)), r2(C + r * Math.sin(a))] as const;
}

function segmentPath(i: number) {
  const a0 = i * 30 - 15;
  const a1 = a0 + 30;
  const [x0, y0] = polar(R_OUT, a0);
  const [x1, y1] = polar(R_OUT, a1);
  const [x2, y2] = polar(R_IN, a1);
  const [x3, y3] = polar(R_IN, a0);
  return `M${x0} ${y0} A${R_OUT} ${R_OUT} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${R_IN} ${R_IN} 0 0 0 ${x3} ${y3} Z`;
}

// ---- Share card (drawn on a canvas so it can be shared or downloaded as a PNG) ----
async function drawCard(sign: ZodiacSign): Promise<Blob | null> {
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  if (!x) return null;

  const g = x.createRadialGradient(W / 2, H * 0.42, 50, W / 2, H * 0.42, W);
  g.addColorStop(0, "#7a3410");
  g.addColorStop(0.45, "#1c0d14");
  g.addColorStop(1, "#07070f");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);

  // stars
  for (let i = 0; i < 140; i++) {
    const sx = (i * 977) % W, sy = (i * 541) % H;
    if (sy > 640 && sy < 1100 && sx > 120 && sx < W - 120) continue; // keep stars off the text
    x.fillStyle = `rgba(255,240,220,${0.25 + ((i * 37) % 60) / 100})`;
    x.beginPath();
    x.arc(sx, sy, 1 + (i % 3), 0, Math.PI * 2);
    x.fill();
  }

  await document.fonts.ready;
  const display = '"Fraunces Variable", Georgia, serif';
  const sans = '"Inter Variable", system-ui, sans-serif';
  x.textAlign = "center";

  x.fillStyle = "#e0b04f";
  x.font = `500 30px ${sans}`;
  x.fillText("D R I N K   Y O U R   S I G N", W / 2, 150);

  x.font = `340px ${display}`;
  x.fillText(glyph(sign), W / 2, 560);

  x.fillStyle = "#ffffff";
  x.font = `600 120px ${display}`;
  x.fillText(`I'm ${/^[AEIOU]/.test(sign.name) ? "an" : "a"} ${sign.name}`, W / 2, 760);

  x.fillStyle = "#b9b8cc";
  x.font = `400 42px ${sans}`;
  x.fillText(`${sign.dates}  ·  ${sign.element} sign`, W / 2, 840);

  x.fillStyle = "#ffffff";
  x.font = `italic 500 56px ${display}`;
  x.fillText("I'm drinking my sign in 2027.", W / 2, 990);

  x.fillStyle = "#b9b8cc";
  x.font = `400 36px ${sans}`;
  x.fillText("One can. One flavor. All 12 signs.", W / 2, 1060);

  x.fillStyle = "#e0b04f";
  x.font = `600 44px ${display}`;
  x.fillText("✦ Zodiac Punch", W / 2, 1220);

  return new Promise((res) => c.toBlob(res, "image/png"));
}

export function ZodiacWheel({ sign, onPick }: { sign: ZodiacSign; onPick: (slug: string) => void }) {
  const index = SIGNS.findIndex((s) => s.slug === sign.slug);
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  // Keep the selected sign at the top by rotating -index*30 degrees, always the short way round.
  // (Adjusting state during render when a prop changes is React's recommended pattern.)
  const [rotation, setRotation] = useState(-index * 30);
  const [prevIndex, setPrevIndex] = useState(index);
  if (index !== prevIndex) {
    let next = -index * 30;
    while (next - rotation > 180) next -= 360;
    while (rotation - next > 180) next += 360;
    setPrevIndex(index);
    setRotation(next);
  }

  const pickIndex = (i: number) => {
    setShareMsg(null);
    onPick(SIGNS[(i + 12) % 12].slug);
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); pickIndex(i + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); pickIndex(i - 1); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickIndex(i); }
  };

  const share = async () => {
    const blob = await drawCard(sign);
    if (!blob) return;
    const file = new File([blob], `zodiac-punch-${sign.slug}.png`, { type: "image/png" });
    const text = `I'm ${/^[AEIOU]/.test(sign.name) ? "an" : "a"} ${sign.name} and I'm drinking my sign in 2027 ✦ Zodiac Punch`;
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return;
      }
    } catch {
      return; // user cancelled the share sheet
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
    setShareMsg("Card saved. Post it and tag your friends!");
  };

  const article = /^[AEIOU]/.test(sign.name) ? "an" : "a";

  return (
    <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
      {/* WHEEL */}
      <div className="relative mx-auto w-full max-w-[460px]">
        <span aria-hidden className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-3 text-2xl text-gold">▼</span>
        <svg viewBox="0 0 400 400" className="w-full drop-shadow-[0_0_40px_rgba(224,176,79,0.15)]" role="radiogroup" aria-label="Choose your zodiac sign">
          <defs>
            <clipPath id="zp-hub">
              <circle cx={C} cy={C} r={R_IN - 8} />
            </clipPath>
            <radialGradient id="zp-hubglow">
              <stop offset="0%" stopColor="#7a3410" />
              <stop offset="100%" stopColor="#11111f" />
            </radialGradient>
          </defs>

          <g
            style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "200px 200px" }}
            className="transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
          >
            {SIGNS.map((s, i) => {
              const active = i === index;
              const mid = i * 30;
              const [gx, gy] = polar(R_GLYPH, mid);
              const [ox, oy] = polar(active ? 8 : 0, mid);
              return (
                <g
                  key={s.slug}
                  role="radio"
                  aria-checked={active}
                  aria-label={`${s.name}, ${s.dates}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => pickIndex(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className="cursor-pointer outline-none [&:focus-visible>path]:stroke-white"
                  style={{ transform: `translate(${ox - C}px, ${oy - C}px)`, transition: "transform .4s" }}
                >
                                    <path
                    d={segmentPath(i)}
                    fill={hue(i)}
                    strokeWidth={active ? 3 : 2}
                    // theme-aware: slice strength and separators come from CSS variables
                    style={{ fillOpacity: active ? 1 : "var(--zp-slice)", stroke: active ? "var(--color-gold)" : "var(--color-night)" }}
                    className="transition-[fill-opacity] duration-300"
                  />
                  {/* counter-rotate the glyph so it stays upright */}
                  <text
                    x={gx}
                    y={gy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={active ? 34 : 28}
                    fill="#fff"
                                        stroke="rgba(0,0,0,0.35)"
                    strokeWidth={3}
                    paintOrder="stroke"
                    style={{ transform: `rotate(${-rotation}deg)`, transformOrigin: `${gx}px ${gy}px`, transition: "transform .7s cubic-bezier(.2,.8,.2,1)" }}
                    className="pointer-events-none select-none motion-reduce:transition-none"
                  >
                    {glyph(s)}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Hub: the can, which never rotates */}
          <circle cx={C} cy={C} r={R_IN - 4} fill="url(#zp-hubglow)" stroke="#e0b04f" strokeOpacity={0.5} />
          <image href="/can-front.jpg" x={C - 46} y={C - 100} width={92} height={200} clipPath="url(#zp-hub)" preserveAspectRatio="xMidYMid meet" />
        </svg>
        <p className="mt-4 text-center text-sm text-mist">Tap a sign to find yours</p>
      </div>

      {/* SHARE CARD */}
      <div aria-live="polite" className="relative overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-br from-[#3a1a0c] via-ink to-night p-8 sm:p-10">
        <p className="text-xs uppercase tracking-[0.35em] text-gold">Your sign</p>
        <p className="mt-4 font-display text-7xl text-gold">{glyph(sign)}</p>
        <h3 className="mt-3 font-display text-4xl sm:text-5xl">I&apos;m {article} {sign.name}</h3>
        <p className="mt-2 text-mist">{sign.dates} · {sign.element} sign</p>
        <p className="mt-6 font-display text-2xl italic">I&apos;m drinking my sign in 2027.</p>
        <p className="mt-1 text-sm text-mist">One can. One flavor. All 12 signs.</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#join" className="rounded-full bg-gold px-6 py-3 font-semibold text-night transition hover:bg-gold-soft">
            Join the waitlist as {article} {sign.name}
          </a>
          <button onClick={share} className="rounded-full border border-white/25 px-6 py-3 transition hover:border-white/60">
            Share my sign
          </button>
        </div>
        {shareMsg && <p className="mt-3 text-sm text-gold">{shareMsg}</p>}
      </div>
    </div>
  );
}