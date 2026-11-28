import { glyph, type ZodiacSign } from "@/lib/zodiac";

// Lightweight 2D can for phones without WebGL or users who prefer reduced motion.
export function CanFallback({ sign }: { sign: ZodiacSign }) {
  return (
    <svg viewBox="0 0 200 440" className="mx-auto h-full max-h-[440px]" role="img" aria-label={`Prototype can for ${sign.name}`}>
      <defs>
        <linearGradient id="shine" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      <rect x="40" y="20" width="120" height="400" rx="18" fill="#c9ccd1" />
      <rect x="40" y="48" width="120" height="344" fill={sign.canColor} />
      <text x="100" y="190" textAnchor="middle" fontSize="80" fill={sign.accent}>{glyph(sign)}</text>
      <text x="100" y="245" textAnchor="middle" fontSize="20" fontFamily="Georgia, serif" fontWeight="600" fill={sign.accent}>
        {sign.name.toUpperCase()}
      </text>
      <text x="100" y="275" textAnchor="middle" fontSize="11" letterSpacing="2" fill={sign.accent}>ZODIAC PUNCH</text>
      <text x="100" y="372" textAnchor="middle" fontSize="7" letterSpacing="1" fill={sign.accent} opacity="0.7">PROTOTYPE ARTWORK</text>
      <rect x="40" y="20" width="120" height="400" rx="18" fill="url(#shine)" />
    </svg>
  );
}
