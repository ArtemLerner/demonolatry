import { describe, it, expect } from "vitest";
import { bookingFormSchema, newsletterSchema, sanitizeText } from "@/lib/validation";

describe("bookingFormSchema", () => {
  it("accepts a valid booking", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "artem@example.com",
      phone: "+1 (555) 000-0000",
      pageCode: "PAGE-123",
      service: "consultation",
      message: "Hello",
      consent: true,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(true);
  });

  it("requires pageCode", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "artem@example.com",
      phone: "+1 (555) 000-0000",
      service: "consultation",
      message: "Hello",
      consent: true,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.some((i) => i.path.includes("pageCode"))).toBe(true);
  });

  it("requires phone starting with +", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "artem@example.com",
      phone: "15550000000",
      pageCode: "PAGE-123",
      service: "consultation",
      message: "Hello",
      consent: true,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.some((i) => i.path.includes("phone"))).toBe(true);
  });

  it("requires phone with sufficient length", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "artem@example.com",
      phone: "+1",
      pageCode: "PAGE-123",
      service: "consultation",
      message: "Hello",
      consent: true,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.some((i) => i.path.includes("phone"))).toBe(true);
  });

  it("requires consent", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "artem@example.com",
      phone: "+1 (555) 000-0000",
      pageCode: "PAGE-123",
      service: "consultation",
      message: "Hello",
      consent: false,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.some((i) => i.path.includes("consent"))).toBe(true);
  });

  it("requires a valid email", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "not-an-email",
      phone: "+1 (555) 000-0000",
      service: "consultation",
      message: "",
      consent: true,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(false);
  });

  it("requires phone", () => {
    const result = bookingFormSchema.safeParse({
      name: "Artem",
      email: "artem@example.com",
      phone: "",
      service: "consultation",
      message: "",
      consent: true,
      turnstileToken: "tok_123",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.some((i) => i.path.includes("phone"))).toBe(true);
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
