// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";

import Stopka from "@/components/Stopka";
import Analytics from "@/components/Analytics";
import Schowek from "@/components/Schowek";
import CookieBar from "@/components/CookieBar";

// latin-ext jest konieczne: bez niego polskie znaki lecą z Ariala.
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin", "latin-ext"], display: "swap" });

/* ===========================================
   SEO META + OG + ROBOTS
   =========================================== */
const SITE_NAME = "Osada SŁOK";
const SITE_URL = "https://slok.com.pl";
const SITE_TITLE = "Działki nad zalewem Słok koło Bełchatowa | Osada SŁOK";
const SITE_DESC =
  "Działki budowlane i usługowe na sprzedaż nad zalewem Słok, 9 km od Bełchatowa. Las sosnowy, woda, obowiązujący MPZP. Zobacz ceny i zaznacz działkę na mapie.";

export const viewport: Viewport = {
  themeColor: "#edf2f0",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },

  description: SITE_DESC,

  alternates: { canonical: SITE_URL },

  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESC,
    images: [
      {
        url: `${SITE_URL}/og-2026.jpg`,
        width: 1200,
        height: 630,
        alt: "Osada SŁOK – działki nad wodą",
      },
    ],
    locale: "pl_PL",
  },

  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESC,
    images: [`${SITE_URL}/og-2026.jpg`],
  },

  robots: { index: true, follow: true },
};

/* ===========================================
   ROOT LAYOUT
   =========================================== */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" className={`${instrument.variable}`}>
      <body className="antialiased flex flex-col">
        {/* GA4 (ładuje się dopiero po zgodzie z CookieBar) */}
        <Analytics />

        <div className="flex-1">{children}</div>

        <Stopka />

        {/* Zaznaczone działki: pasek na dole, wspólny dla całej strony */}
        <Schowek />

        {/* ✅ CookieBar tylko raz i na końcu body */}
        <CookieBar />
      </body>
    </html>
  );
}