import type { Metadata, Viewport } from "next";
// Self-hosted fonts from npm: no request to Google at runtime or build time.
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zodiac Punch | Sip the Stars (Prototype)",
  description: "One can. One flavor. All 12 zodiac signs. Launching 2027. Join the waitlist.",
  robots: { index: false, follow: false }, // prototype: keep out of search engines
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff4e8" },
    { media: "(prefers-color-scheme: dark)", color: "#07070f" },
  ],
};

// Runs before the page paints: picks light/dark from the saved choice or the device setting,
// so there's no flash of the wrong theme.
const themeScript = `(function(){try{var t=localStorage.getItem("zp-theme")||"system";var d=t==="system"?(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):t;document.documentElement.dataset.theme=d;}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
