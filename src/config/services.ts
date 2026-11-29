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
      "A focused one-on-one session to discuss your situation, your questions, and the path forward.",
    price: 7500, // $75.00
    durationMin: 30,
    active: true,
    sortOrder: 1,
  },
  {
    id: "srv_deep_reading",
    key: "deep_reading",
    name: "Deep Reading / Ritual Guidance",
    description:
      "A longer working: reading, ritual planning, and personalised guidance for a specific working.",
    price: 18000, // $180.00
    durationMin: 60,
    active: true,
    sortOrder: 2,
  },
  {
    id: "srv_ongoing",
    key: "ongoing_guidance",
    name: "Ongoing Guidance",
    description:
      "Monthly support across multiple sessions. For committed workings that unfold over time.",
    price: 45000, // $450.00
    durationMin: 60,
    active: true,
    sortOrder: 3,
  },
] as const;

export const serviceByKey = (key: string) =>
  SERVICES.find((s) => s.key === key);
