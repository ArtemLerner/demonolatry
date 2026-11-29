import type { Metadata } from "next";
import * as React from "react";
import { Inter } from "next/font/google";
import { Cormorant_Garamond } from "next/font/google";
import Header from "@/components/layout/header";
import { StickyMobileCTA } from "@/components/layout/interactions";
import { CursorGlow } from "@/components/layout/interactions";
import { SoundToggle } from "@/components/layout/interactions";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "[BRAND NAME] — Occult Practitioner. Demonolatry & Ritual Work.",
  description:
    "Book a spiritual consultation or ritual reading online. Dark, atmospheric, premium occult practice. Serving the USA.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "[BRAND NAME]",
    title: "[BRAND NAME] — Occult Practitioner",
    description:
      "Demonolatry and ritual work. Book a consultation or reading online.",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "[BRAND NAME] — Occult Practitioner",
    description: "Demonolatry and ritual work.",
  },
  robots: { index: true, follow: true },
  other: {
    "theme-color": "#09090b",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <head>
        <link rel="icon" href="/favicon.svg" />
        <link rel="sitemap" href="/sitemap.xml" />
        <meta name="theme-color" content="#09090b" />
        <script
          id="json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: "[BRAND NAME]",
              description:
                "Demonolatry and ritual work. Private consultations and ritual guidance.",
              url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
              telephone: process.env.ADMIN_EMAIL || "hello@example.com",
              areaServed: "US",
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Services",
              },
            }),
          }}
        />
      </head>
      <body className={`bg-ink-bg text-ink antialiased ${inter.variable} ${cormorant.variable}`}>
        <a href="#content" className="skip-link">Skip to content</a>
        <Header />
        {children}
        <StickyMobileCTA />
        <CursorGlow />
        <SoundToggle />
      </body>
    </html>
  );
}
