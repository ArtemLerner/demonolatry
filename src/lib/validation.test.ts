import { describe, it, expect } from "vitest";
import { bookingFormSchema, newsletterSchema, sanitizeText } from "@/lib/validation";

describe("bookingFormSchema", () => {
  it("accepts a valid booking", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "artem@example.com",
      phone: "+1 (555) 000-0000",
      service: "consultation",
      dateTime: "2026-12-01T10:00",
      timezone: "America/New_York",
      message: "Hello",
      consent: true,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(true);
  });

  it("requires consent", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "artem@example.com",
      phone: "",
      service: "consultation",
      dateTime: "2026-12-01T10:00",
      timezone: "America/New_York",
      message: "",
      consent: false,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toContain("consent");
  });

  it("requires a valid email", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "not-an-email",
      phone: "",
      service: "consultation",
      dateTime: "2026-12-01T10:00",
      timezone: "America/New_York",
      message: "",
      consent: true,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(false);
  });

  it("defaults phone and message to empty strings", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "artem@example.com",
      service: "consultation",
      dateTime: "2026-12-01T10:00",
      timezone: "America/New_York",
      consent: true,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe("");
      expect(result.data.message).toBe("");
    }
  });
});

describe("newsletterSchema", () => {
  it("accepts a valid email", () => {
    const result = newsletterSchema.safeParse({
      email: "artem@example.com",
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a bad email", () => {
    const result = newsletterSchema.safeParse({
      email: "nope",
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(false);
  });
});

describe("sanitizeText", () => {
  it("strips HTML tags and collapses whitespace", () => {
    expect(sanitizeText("<b>hi</b>   there")).toBe("hi there");
  });

  it("trims leading/trailing whitespace", () => {
    expect(sanitizeText("  pad  ")).toBe("pad");
  });
});
