"use server";

import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";
import { getResend, FROM_EMAIL, ADMIN_EMAIL } from "@/lib/resend";
import { bookingFormSchema, sanitizeText } from "@/lib/validation";
import { verifyTurnstile } from "@/lib/turnstile";
import { rateLimit } from "@/lib/rate-limit";
import { serviceByKey } from "@/config/services";
import { headers } from "next/headers";
import { createHash } from "crypto";
import type { ServiceKey } from "@/types";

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

export async function createBooking(formData: FormData) {
  "use server";

  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    service: formData.get("service"),
    dateTime: formData.get("dateTime"),
    timezone: formData.get("timezone"),
    message: formData.get("message"),
    consent: formData.get("consent"),
    turnstileToken: formData.get("turnstileToken"),
    // Honeypot field — must be empty.
    website: formData.get("website"),
  };

  // Honeypot check
  if (raw.website && String(raw.website).trim().length > 0) {
    return { error: "Submission rejected." };
  }

  const ip = await getClientIP();
  const ipHash = ip ? sha256(ip) : null;

  // Rate limit per IP (10 submissions per 10 minutes)
  if (ip) {
    const limit = rateLimit(`booking:${ip}`, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      return { error: "Too many submissions. Try again later." };
    }
  }

  // Validate with Zod
  const parsed = bookingFormSchema.safeParse({
    name: raw.name,
    email: raw.email,
    phone: raw.phone,
    service: raw.service,
    dateTime: raw.dateTime,
    timezone: raw.timezone,
    message: sanitizeText(String(raw.message || "")),
    consent: String(raw.consent) === "true",
    turnstileToken: raw.turnstileToken,
  });

  if (!parsed.success) {
    const firstIssue = (parsed.error as any).issues?.[0] || (parsed.error as any).errors?.[0];
    return { error: firstIssue?.message || "Invalid submission." };
  }

  const data = parsed.data;

  // Verify Turnstile
  const turnstile = await verifyTurnstile(data.turnstileToken, ip);
  if (!turnstile.success) {
    return { error: "Verification failed. Please try again." };
  }

  const service = serviceByKey(data.service);
  if (!service || !service.active) {
    return { error: "Selected service is not available." };
  }

  const supabase = await createSupabaseServer();

  // Insert lead
  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .insert([
      {
        email: data.email,
        name: data.name || null,
        phone: data.phone || null,
        source: "booking",
        ip_hash: ipHash,
        consent_given: data.consent,
        consent_at: data.consent ? new Date().toISOString() : null,
      },
    ])
    .select("id")
    .single();

  if (leadError || !lead) {
    console.error("[booking] lead insert error:", leadError);
    return { error: "Could not save your booking. Try again." };
  }

  // Insert booking as pending
  const scheduledAt = new Date(data.dateTime).toISOString();
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert([
      {
        lead_id: lead.id,
        service_key: data.service,
        price_cents: service.price,
        status: "pending",
        scheduled_at: scheduledAt,
        timezone: data.timezone,
        message: data.message || null,
      },
    ])
    .select("id, stripe_session_id")
    .single();

  if (bookingError || !booking) {
    console.error("[booking] booking insert error:", bookingError);
    return { error: "Could not save your booking. Try again." };
  }

  // Create Stripe Checkout Session
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: service.name,
            description: service.description,
          },
          unit_amount: service.price,
        },
        quantity: 1,
      },
    ],
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/booking/cancelled`,
    customer_email: data.email,
    metadata: {
      booking_id: booking.id,
      lead_id: lead.id,
      service: data.service,
    },
  });

  // Store the stripe session id on the booking
  await supabase
    .from("bookings")
    .update({ stripe_session_id: session.id })
    .eq("id", booking.id);

  // Notify admin (best effort; don't fail booking on email error)
  try {
    await getResend().emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `New pending booking — ${service.name}`,
      text: `A new pending booking has been created.\n\nClient: ${data.name} (${data.email})\nService: ${service.name} — $${(service.price / 100).toFixed(2)}\nTime: ${data.dateTime} (${data.timezone})\nBooking ID: ${booking.id}\n\nApprove payment in Stripe dashboard.`,
    });
  } catch (e) {
    console.error("[booking] admin notification email failed:", e);
  }

  redirect(session.url!);
}
