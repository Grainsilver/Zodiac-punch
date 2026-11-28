import type { Metadata, Viewport } from "next";
// Self-hosted fonts from npm: no request to Google at runtime or build time.
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zodiac Punch | Sip the Stars (Prototype)",
  description: "A tequila cocktail with a can for every zodiac sign. Launching 2027. Join the waitlist.",
  robots: { index: false, follow: false }, // prototype: keep out of search engines
};

export const viewport: Viewport = { themeColor: "#07070f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
