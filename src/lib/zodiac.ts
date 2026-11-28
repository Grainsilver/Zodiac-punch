// The 12 signs shown in the sign picker.
// Dates and elements are standard Western astrology.
// Can colours are PROTOTYPE placeholders, not Zodiac Punch's real can artwork.

export type Element = "Fire" | "Earth" | "Air" | "Water";

export type ZodiacSign = {
  slug: string;
  name: string;
  symbol: string; // Unicode glyph
  dates: string;
  element: Element;
  canColor: string; // main label colour (placeholder)
  accent: string; // secondary label colour (placeholder)
};

export const SIGNS: ZodiacSign[] = [
  { slug: "aries", name: "Aries", symbol: "♈", dates: "Mar 21 – Apr 19", element: "Fire", canColor: "#8f1d2c", accent: "#f2b84b" },
  { slug: "taurus", name: "Taurus", symbol: "♉", dates: "Apr 20 – May 20", element: "Earth", canColor: "#2f5d3a", accent: "#e9c98b" },
  { slug: "gemini", name: "Gemini", symbol: "♊", dates: "May 21 – Jun 20", element: "Air", canColor: "#c9a227", accent: "#1d2340" },
  { slug: "cancer", name: "Cancer", symbol: "♋", dates: "Jun 21 – Jul 22", element: "Water", canColor: "#5c7fa3", accent: "#f4efe6" },
  { slug: "leo", name: "Leo", symbol: "♌", dates: "Jul 23 – Aug 22", element: "Fire", canColor: "#d4761c", accent: "#fff1c9" },
  { slug: "virgo", name: "Virgo", symbol: "♍", dates: "Aug 23 – Sep 22", element: "Earth", canColor: "#7b8a5b", accent: "#f4efe6" },
  { slug: "libra", name: "Libra", symbol: "♎", dates: "Sep 23 – Oct 22", element: "Air", canColor: "#c77d97", accent: "#2a1730" },
  { slug: "scorpio", name: "Scorpio", symbol: "♏", dates: "Oct 23 – Nov 21", element: "Water", canColor: "#3b1238", accent: "#e0a94a" },
  { slug: "sagittarius", name: "Sagittarius", symbol: "♐", dates: "Nov 22 – Dec 21", element: "Fire", canColor: "#5a2a82", accent: "#f2b84b" },
  { slug: "capricorn", name: "Capricorn", symbol: "♑", dates: "Dec 22 – Jan 19", element: "Earth", canColor: "#3a3a3f", accent: "#d9c08a" },
  { slug: "aquarius", name: "Aquarius", symbol: "♒", dates: "Jan 20 – Feb 18", element: "Air", canColor: "#1f7a8c", accent: "#e8f6f3" },
  { slug: "pisces", name: "Pisces", symbol: "♓", dates: "Feb 19 – Mar 20", element: "Water", canColor: "#2b3f8f", accent: "#bfe3ff" },
];

export const SIGN_SLUGS = SIGNS.map((s) => s.slug) as [string, ...string[]];

export function getSign(slug: string): ZodiacSign {
  return SIGNS.find((s) => s.slug === slug) ?? SIGNS[0];
}

// Text variation selector so phones render the glyph as a symbol, not an emoji.
export const glyph = (s: ZodiacSign) => `${s.symbol}︎`;
