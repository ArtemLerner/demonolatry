import { z } from "zod";

const EMAIL_SCHEMA = z
  .string()
  .min(1, "Email is required")
  .email("Enter a valid email address");

const NAME_SCHEMA = z
  .string()
  .min(1, "Name is required")
  .max(100, "Name is too long")
  .trim();

const PHONE_SCHEMA = z
  .string()
  .min(1, "WhatsApp number is required")
  .max(30, "Phone number is too long")
  .trim();

const PAGE_CODE_SCHEMA = z
  .string()
  .min(1, "Page code is required")
  .max(50, "Page code is too long")
  .trim();

const MESSAGE_SCHEMA = z
  .string()
  .max(1000, "Message is too long")
  .trim()
  .default("");

export const bookingFormSchema = z.object({
  name: NAME_SCHEMA,
  email: EMAIL_SCHEMA,
  phone: PHONE_SCHEMA,
  pageCode: PAGE_CODE_SCHEMA,
  service: z.string().min(1, "Please select a service"),
  message: MESSAGE_SCHEMA,
  consent: z
    .boolean()
    .refine((v) => v === true, { message: "You must consent to the terms" }),
  turnstileToken: z.string().default(""),
});

export const newsletterSchema = z.object({
  email: EMAIL_SCHEMA,
  turnstileToken: z.string().min(1, "Verification failed"),
});

export type BookingFormValues = z.infer<typeof bookingFormSchema>;
export type NewsletterFormValues = z.infer<typeof newsletterSchema>;

/**
 * Sanitise free text: strip HTML tags and collapse whitespace.
 * The message field carries a notice not to submit sensitive data.
 */
export function sanitizeText(input: string): string {
  return input.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}
