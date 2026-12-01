"use server";

import { createSupabaseServer } from "@/lib/supabase/server";
import { newsletterSchema } from "@/lib/validation";
import { verifyTurnstile } from "@/lib/turnstile";
import { rateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";
import { createHash } from "crypto";

async function getClientIP(): Promise<string | undefined> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = h.get("x-real-ip");
  if (real) return real;
  return undefined;
}

function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

export async function signupNewsletter(formData: FormData) {
  "use server";

  const rawEmail = String(formData.get("email") || "").trim();
  const turnstileToken = String(formData.get("turnstileToken") || "");

  // Rate limit per IP (10 signups per 10 minutes)
  const ip = await getClientIP();
  if (ip) {
    const ipHash = sha256(ip);
    const limit = rateLimit(`newsletter:${ipHash}`, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      return { error: "Too many signups. Try again later." };
    }
  }

  // Validate with Zod
  const parsed = newsletterSchema.safeParse({
    email: rawEmail,
    turnstileToken,
  });

  if (!parsed.success) {
    const issues = (parsed.error as { issues?: Array<{ message?: string }> }).issues;
    const errors = (parsed.error as { errors?: Array<{ message?: string }> }).errors;
    const firstIssue = issues?.[0] || errors?.[0];
    return { error: firstIssue?.message || "Invalid signup." };
  }

  const data = parsed.data;

  // Verify Turnstile
  const turnstile = await verifyTurnstile(data.turnstileToken, ip);
  if (!turnstile.success) {
    return { error: "Verification failed. Please try again." };
  }

  const supabase = await createSupabaseServer();

  const ipHash = ip ? sha256(ip) : null;

  const { error } = await supabase
    .from("newsletter_subscribers")
    .insert([{ email: data.email, ip_hash: ipHash, subscribed: true }]);

  if (error) {
    // Duplicate email is not an error — idempotent signup.
    if (error.code === "23505") {
      return { ok: true, message: "Already subscribed." };
    }
    return { error: "Could not complete signup. Try again." };
  }

  return { ok: true, message: "Subscribed successfully." };
}

export async function signupNewsletterSimple(email: string) {
  // Backward-compatible: simple email-only signup (no Turnstile, no rate limit).
  // Used by internal flows only. Prefer signupNewsletter(formData) for public forms.
  const supabase = await createSupabaseServer();

  const { error } = await supabase
    .from("newsletter_subscribers")
    .insert([{ email, subscribed: true }]);

  if (error) throw error;
}
