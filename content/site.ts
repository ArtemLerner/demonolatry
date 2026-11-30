export const SITE = {
  name: "Maragel",
  tagline: "Occult practitioner. Demonolatry & ritual work.",
  description:
    "Maragel — private consultations and ritual guidance in demonolatry. Book a spiritual consultation or reading online. Dark, atmospheric, premium occult practice. Serving the USA.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  email: process.env.ADMIN_EMAIL || "hello@example.com",
  whatsapp: "+380674350404",
  responseTimePromise: "We respond within 24 hours.",
  currency: "usd",
  country: "US",
} as const;

export const NAV_LINKS = [
  { href: "#services", label: "Services" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#about", label: "About" },
  { href: "#faq", label: "FAQ" },
  { href: "/booking", label: "Book a session" },
] as const;

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
  { label: "TikTok", href: "https://tiktok.com", icon: "tiktok" },
  { label: "Discord", href: "https://discord.gg", icon: "discord" },
  { label: "WhatsApp", href: "https://wa.me/380674350404", icon: "whatsapp" },
] as const;

export const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/admin/login", label: "Admin" },
] as const;

export const DISCLAIMER =
  "Services are offered for spiritual and entertainment purposes. No outcomes are guaranteed. Not medical, legal, or financial advice.";
