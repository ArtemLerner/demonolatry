import type { Metadata } from "next";
import * as React from "react";
import { Inter } from "next/font/google";
import { Cormorant_Garamond } from "next/font/google";
import Header from "@/components/layout/header";
import { StickyMobileCTA } from "@/components/layout/interactions";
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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  title: {
    template: "%s | Maragel",
    default: "Maragel — Demonologist & Ritual Practitioner",
  },
  description:
    "Maragel — private consultations and ritual guidance in demonolatry. Over 5 years of experience working with the Goetia. Book a spiritual consultation or reading online. Free consultation, diagnostics from $30, rituals from $150.",
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Maragel",
    title: "Maragel — Demonologist & Ritual Practitioner",
    description:
      "Private consultations and ritual guidance in demonolatry. Over 5 years of experience working with the Goetia. Free consultation, diagnostics from $30, rituals from $150.",
    url: SITE_URL,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Maragel — Demonologist & Ritual Practitioner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Maragel — Demonologist & Ritual Practitioner",
    description:
      "Private consultations and ritual guidance in demonolatry. Over 5 years of experience working with the Goetia.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
  other: {
    "theme-color": "#0a0a0a",
    "whatsapp": "+380674350404",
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
        <link rel="sitemap" href="/sitemap.xml" />
        <meta name="theme-color" content="#0a0a0a" />
        <script
          id="json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: "Maragel",
              alternateName: ["Maragel Demonologist", "Maragel Ritual Work"],
              description:
                "Private consultations and ritual guidance in demonolatry. Over 5 years of experience working with the Goetia. Book a spiritual consultation or reading online.",
              url: SITE_URL,
              telephone: "+380674350404",
              areaServed: ["US", "UA", "World"],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Services",
              },
              sameAs: [
                "https://instagram.com",
                "https://tiktok.com",
                "https://discord.gg",
                "https://wa.me/380674350404",
              ],
            }),
          }}
        />
      </head>
      <body className={`bg-ink-bg text-ink antialiased ${inter.variable} ${cormorant.variable}`}>
        <a href="#content" className="skip-link">Skip to content</a>
        <Header />
        {children}
        <StickyMobileCTA />
      </body>
    </html>
  );
}
