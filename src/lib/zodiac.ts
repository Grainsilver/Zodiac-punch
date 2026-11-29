// The 12 signs shown in the sign picker.
// Dates and elements are standard Western astrology.
// Zodiac Punch launches with ONE universal can for all 12 signs, so signs carry no can artwork.

export type Element = "Fire" | "Earth" | "Air" | "Water";

export type ZodiacSign = {
  slug: string;
  name: string;
  symbol: string; // Unicode glyph
  dates: string;
  element: Element;
};

export const SIGNS: ZodiacSign[] = [
  { slug: "aries", name: "Aries", symbol: "♈", dates: "Mar 21 – Apr 19", element: "Fire" },
  { slug: "taurus", name: "Taurus", symbol: "♉", dates: "Apr 20 – May 20", element: "Earth" },
  { slug: "gemini", name: "Gemini", symbol: "♊", dates: "May 21 – Jun 20", element: "Air" },
  { slug: "cancer", name: "Cancer", symbol: "♋", dates: "Jun 21 – Jul 22", element: "Water" },
  { slug: "leo", name: "Leo", symbol: "♌", dates: "Jul 23 – Aug 22", element: "Fire" },
  { slug: "virgo", name: "Virgo", symbol: "♍", dates: "Aug 23 – Sep 22", element: "Earth" },
  { slug: "libra", name: "Libra", symbol: "♎", dates: "Sep 23 – Oct 22", element: "Air" },
  { slug: "scorpio", name: "Scorpio", symbol: "♏", dates: "Oct 23 – Nov 21", element: "Water" },
  { slug: "sagittarius", name: "Sagittarius", symbol: "♐", dates: "Nov 22 – Dec 21", element: "Fire" },
  { slug: "capricorn", name: "Capricorn", symbol: "♑", dates: "Dec 22 – Jan 19", element: "Earth" },
  { slug: "aquarius", name: "Aquarius", symbol: "♒", dates: "Jan 20 – Feb 18", element: "Air" },
  { slug: "pisces", name: "Pisces", symbol: "♓", dates: "Feb 19 – Mar 20", element: "Water" },
];

export const SIGN_SLUGS = SIGNS.map((s) => s.slug) as [string, ...string[]];

export function getSign(slug: string): ZodiacSign {
  return SIGNS.find((s) => s.slug === slug) ?? SIGNS[0];
}

// Text variation selector so phones render the glyph as a symbol, not an emoji.
export const glyph = (s: ZodiacSign) => `${s.symbol}\uFE0E`;