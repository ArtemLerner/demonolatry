"use server";

import { redirect } from "next/navigation";
import { createSupabaseServiceRole } from "@/lib/supabase/server";
import { getResend, getFromEmail, getAdminEmail } from "@/lib/resend";
import { bookingFormSchema, sanitizeText } from "@/lib/validation";
import { verifyTurnstile } from "@/lib/turnstile";
import { rateLimit } from "@/lib/rate-limit";
import { serviceByKey } from "@/config/services";
import { headers } from "next/headers";
import { createHash } from "crypto";
import {
  getProvider,
  isProviderAvailable,
  type PaymentProviderName,
} from "@/lib/payment";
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
    paymentProvider: formData.get("paymentProvider"),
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
    paymentProvider: raw.paymentProvider,
  });

  if (!parsed.success) {
    const firstIssue = (parsed.error as any).issues?.[0] || (parsed.error as any).errors?.[0];
    return { error: firstIssue?.message || "Invalid submission." };
  }

  const data = parsed.data;

  // Validate scheduled date/time is in the future (at least 1 hour ahead).
  const scheduledAt = new Date(data.dateTime);
  const now = new Date();
  const minFuture = new Date(now.getTime() + 60 * 60 * 1000);
  if (isNaN(scheduledAt.getTime()) || scheduledAt <= minFuture) {
    return { error: "Please select a date and time at least 1 hour in the future." };
  }

  // Verify Turnstile
  const turnstile = await verifyTurnstile(data.turnstileToken, ip);
  if (!turnstile.success) {
    return { error: "Verification failed. Please try again." };
  }

  const service = serviceByKey(data.service);
  if (!service || !service.active) {
    return { error: "Selected service is not available." };
  }

  // Validate payment provider
  const providerName = (data.paymentProvider || "manual") as PaymentProviderName;
  if (!isProviderAvailable(providerName)) {
    return { error: "Selected payment method is not available." };
  }

  const supabase = createSupabaseServiceRole();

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
  const scheduledAtISO = scheduledAt.toISOString();
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert([
      {
        lead_id: lead.id,
        service_key: data.service,
        price_cents: service.price,
        status: "pending",
        scheduled_at: scheduledAtISO,
        timezone: data.timezone,
        message: data.message || null,
      },
    ])
    .select("id")
    .single();

  if (bookingError || !booking) {
    console.error("[booking] booking insert error:", bookingError);
    return { error: "Could not save your booking. Try again." };
  }

  const provider = getProvider(providerName);

  // Create payment via provider
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const paymentResult = await provider.createPayment({
    bookingId: booking.id,
    amountCents: service.price,
    currency: "usd",
    description: service.name,
    clientEmail: data.email,
    clientName: data.name,
    successUrl: `${siteUrl}/booking/success?booking_id=${booking.id}`,
    cancelUrl: `${siteUrl}/booking/cancelled?booking_id=${booking.id}`,
  });

  // Update booking with provider info
  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (providerName === "crypto") {
    // Crypto: awaiting payment until webhook confirms
    updatePayload.status = "awaiting_payment";
    if (paymentResult.externalId) {
      updatePayload.external_id = paymentResult.externalId;
    }
  } else {
    // Manual: awaiting manual approval
    updatePayload.status = "awaiting_payment";
  }

  await supabase.from("bookings").update(updatePayload).eq("id", booking.id);

  // Create payment record
  await supabase.from("payments").insert([
    {
      booking_id: booking.id,
      provider: providerName,
      amount_cents: service.price,
      currency: "usd",
      status: providerName === "crypto" ? "awaiting_payment" : "awaiting_payment",
      external_id: paymentResult.externalId || null,
    },
  ]);

  // Validate email env vars up front — fail fast with a clear message
  // instead of silently swallowing Resend errors later.
  let fromEmail: string;
  let adminEmail: string;
  try {
    fromEmail = getFromEmail();
    adminEmail = getAdminEmail();
  } catch (e: any) {
    return { error: `Email not configured: ${e?.message || String(e)}` };
  }

  // Notify admin (best effort; don't fail booking on email error)
  let adminEmailError: string | null = null;
  try {
    await getResend().emails.send({
      from: fromEmail,
      to: adminEmail,
      subject: `New booking awaiting payment — ${service.name}`,
      text: `A new booking has been created and awaits payment.\n\nClient: ${data.name} (${data.email})\nService: ${service.name} — $${(service.price / 100).toFixed(2)}\nTime: ${data.dateTime} (${data.timezone})\nPayment method: ${providerName}\nBooking ID: ${booking.id}\nExternal ID: ${paymentResult.externalId || "—"}\n\nReview in admin dashboard.`,
    });
  } catch (e: any) {
    adminEmailError = `${e?.message || String(e)}`;
    console.error(
      "[booking] admin notification email failed:",
      adminEmailError,
      e?.stack || ""
    );
  }

  // Confirm booking to client
  let clientEmailError: string | null = null;
  try {
    await getResend().emails.send({
      from: fromEmail,
      to: data.email,
      subject: `Your booking is reserved — ${service.name} (Booking #${booking.id})`,
      text: `Hi ${data.name},\n\nYour booking has been received and is awaiting payment.\n\nService: ${service.name} — $${(service.price / 100).toFixed(2)}\nScheduled: ${data.dateTime} (${data.timezone})\nBooking ID: ${booking.id}\nPayment method: ${providerName === "crypto" ? "Crypto (USDT / BTC)" : "Bank / Payoneer"}\n\n${providerName === "crypto" ? "You will be redirected to complete your crypto payment. Once confirmed, your session is locked in." : "We'll review your booking and send you payment instructions (Payoneer request link or bank transfer) shortly."}\n\nSave the date.\n\n— Maragel`,
    });
  } catch (e: any) {
    clientEmailError = `${e?.message || String(e)}`;
    console.error(
      "[booking] client confirmation email failed:",
      clientEmailError,
      e?.stack || ""
    );
  }

  // Redirect: crypto → provider invoice URL; manual → success page with instructions
  const emailErrorParam = clientEmailError || adminEmailError
    ? `&email_error=${encodeURIComponent(
        clientEmailError || adminEmailError || ""
      )}`
    : "";

  if (providerName === "crypto" && paymentResult.redirectUrl) {
    redirect(paymentResult.redirectUrl);
  }

  redirect(`/booking/success?booking_id=${booking.id}&provider=${providerName}${emailErrorParam}`);
}
