import type { Metadata } from "next";
import * as React from "react";
import { Inter } from "next/font/google";
import { Cormorant_Garamond } from "next/font/google";
import Header from "@/components/layout/header";
import { Analytics } from "@vercel/analytics/next";
import { SERVICES } from "@/config/services";
import { SITE } from "@/content/site";
import { QUESTIONS } from "@/content/sections/questions";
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
  description: SITE.description,
  keywords:
    "demonolatry, occult practitioner, spiritual consultation, ritual guidance, Goetia, demonologist, booking, spiritual services, Maragel",
  authors: [{ name: "Maragel", url: SITE_URL }],
  creator: "Maragel",
  publisher: "Maragel",
  category: "Spiritual & Occult Services",
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE.name,
    title: "Maragel — Demonologist & Ritual Practitioner",
    description: SITE.description,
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
    site: "@maragel",
    creator: "@maragel",
    title: "Maragel — Demonologist & Ritual Practitioner",
    description: SITE.description,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  other: {
    "theme-color": "#0a0a0a",
    "whatsapp": SITE.whatsapp,
    "format-detection": "telephone=no",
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
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0a0a0a" />
        <script
          id="json-ld-organization"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: SITE.name,
              alternateName: [
                "Maragel Demonologist",
                "Maragel Ritual Work",
                "Occult Practitioner",
              ],
              description: SITE.description,
              url: SITE_URL,
              telephone: SITE.whatsapp,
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
        <script
          id="json-ld-website"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE.name,
              url: SITE_URL,
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: `${SITE_URL}/booking?service={search_term_string}`,
                },
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
        <script
          id="json-ld-services"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              SERVICES.filter((s) => s.active).map((service) => ({
                "@context": "https://schema.org",
                "@type": "Service",
                serviceType: service.name,
                provider: {
                  "@type": "Organization",
                  name: SITE.name,
                },
                description: service.description,
                areaServed: ["US", "UA", "World"],
                offers: {
                  "@type": "Offer",
                  price: service.price,
                  priceCurrency: SITE.currency.toUpperCase(),
                  availability: "https://schema.org/InStock",
                },
                duration: `PT${service.durationMin}M`,
              }))
            ),
          }}
        />
        <script
          id="json-ld-faq"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: QUESTIONS.items.map((q) => ({
                "@type": "Question",
                name: q.q,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: q.a,
                },
              })),
            }),
          }}
        />
      </head>
      <body className={`bg-ink-bg text-ink antialiased ${inter.variable} ${cormorant.variable}`}>
        <a href="#content" className="skip-link">Skip to content</a>
        <Header />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
