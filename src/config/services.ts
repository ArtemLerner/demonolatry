import type { Service } from "@/types";

/**
 * Single source of truth for services. Edit prices, durations and copy here.
 * Kept in sync with the `services` table via the seed script.
 */
export const SERVICES: Service[] = [
  {
    id: "srv_consultation",
    key: "consultation",
    name: "Consultation",
    description:
      "Free initial consultation. We discuss your situation, your questions, and the path forward. $0 — a meeting to decide whether diagnostics are the right next step. No obligation to proceed.",
    price: 0, // FREE
    durationMin: 20,
    active: true,
    sortOrder: 1,
  },
  {
    id: "srv_diagnostics",
    key: "diagnostics",
    name: "Diagnostics",
    description:
      "Mandatory stage before any ritual. I see what is actually happening — no guesswork, no unnecessary rituals. $30. Nothing begins without diagnostics.",
    price: 3000, // $30.00
    durationMin: 30,
    active: true,
    sortOrder: 2,
  },
  {
    id: "srv_ritual_sphere",
    key: "ritual_sphere",
    name: "Ritual for a Sphere of Life",
    description:
      "A ritual to improve one sphere of life at your discretion — love, money, career, protection, and more. Strictly after mandatory diagnostics. From $150.",
    price: 15000, // $150.00
    durationMin: 60,
    active: true,
    sortOrder: 3,
  },
  {
    id: "srv_cleanse",
    key: "cleanse",
    name: "Cleanse (Possession / Curse / Influence Removal)",
    description:
      "Removal of possession, curses, negative influences, and attachments. Strictly after mandatory diagnostics. From $150.",
    price: 15000, // $150.00
    durationMin: 60,
    active: true,
    sortOrder: 4,
  },
  {
    id: "srv_quick_money",
    key: "quick_money",
    name: "Quick Money",
    description:
      "Fast influx of money. Price confirmed after diagnostics. From $150.",
    price: 15000, // $150.00
    durationMin: 45,
    active: true,
    sortOrder: 5,
  },
] as const;

export const serviceByKey = (key: string) =>
  SERVICES.find((s) => s.key === key);
