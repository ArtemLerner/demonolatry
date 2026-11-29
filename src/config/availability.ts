/**
 * Availability configuration for the optional calendar slot picker.
 * Days are 0 (Sunday) - 6 (Saturday). Times are in the practitioner's local timezone.
 */
export const AVAILABILITY = {
  timezone: "America/New_York",
  // Buffer between sessions in minutes
  bufferMin: 15,
  // Slot duration in minutes (default; services can override)
  defaultSlotMin: 30,
  // Working days and hours
  weekdays: [
    { weekday: 1, start: "10:00", end: "18:00", active: true },  // Monday
    { weekday: 2, start: "10:00", end: "18:00", active: true },  // Tuesday
    { weekday: 3, start: "10:00", end: "18:00", active: true },  // Wednesday
    { weekday: 4, start: "10:00", end: "18:00", active: true },  // Thursday
    { weekday: 5, start: "10:00", end: "17:00", active: true },  // Friday
    { weekday: 6, start: "11:00", end: "15:00", active: true },  // Saturday
    { weekday: 0, start: "00:00", end: "00:00", active: false }, // Sunday closed
  ],
  // Blocked dates (ISO date strings YYYY-MM-DD)
  blockedDates: ["2026-12-25", "2027-01-01"],
} as const;

export type WeekdayAvailability = (typeof AVAILABILITY.weekdays)[number];
