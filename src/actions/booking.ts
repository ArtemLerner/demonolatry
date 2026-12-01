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
    message: sanitizeText(String(raw.message || "")),
    consent: String(raw.consent) === "true",
    turnstileToken: raw.turnstileToken,
  });

  if (!parsed.success) {
    const issues = (parsed.error as { issues?: Array<{ message?: string }> }).issues;
    const errors = (parsed.error as { errors?: Array<{ message?: string }> }).errors;
    const firstIssue = issues?.[0] || errors?.[0];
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
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert([
      {
        lead_id: lead.id,
        service_key: data.service,
        price_cents: service.price,
        status: "pending",
        message: data.message || null,
      },
    ])
    .select("id")
    .single();

  if (bookingError || !booking) {
    console.error("[booking] booking insert error:", bookingError);
    return { error: "Could not save your booking. Try again." };
  }

  // Validate email env vars
  let fromEmail: string;
  let adminEmail: string;
  try {
    fromEmail = getFromEmail();
    adminEmail = getAdminEmail();
  } catch (e) {
    return { error: `Email not configured: ${e instanceof Error ? e.message : String(e)}` };
  }

  // Notify admin — you will contact the client manually
  try {
    await getResend().emails.send({
      from: fromEmail,
      to: adminEmail,
      subject: `New booking request — ${service.name}`,
      text: `A new booking request has been received.\n\nClient: ${data.name} (${data.email})\nWhatsApp: ${data.phone}\nService: ${service.name} — $${(service.price / 100).toFixed(2)}\nMessage: ${data.message || "—"}\nBooking ID: ${booking.id}\n\nPlease contact the client within 24 hours via WhatsApp or email to discuss payment and service details.\n\nReview in admin dashboard.`,
    });
  } catch (e) {
    console.error(
      "[booking] admin notification email failed:",
      e instanceof Error ? e.message : String(e),
      e instanceof Error ? e.stack : ""
    );
  }

  // Confirm booking to client
  try {
    await getResend().emails.send({
      from: fromEmail,
      to: data.email,
      subject: `Your booking request is received — ${service.name} (Booking #${booking.id})`,
      text: `Hi ${data.name},\n\nThank you for your booking request. We have received your request and Maragel will contact you within 24 hours via WhatsApp or email to discuss your service and payment details.\n\nService: ${service.name} — $${(service.price / 100).toFixed(2)}\nBooking ID: ${booking.id}\n\nSave the date.\n\n— Maragel`,
    });
  } catch (e) {
    console.error(
      "[booking] client confirmation email failed:",
      e instanceof Error ? e.message : String(e),
      e instanceof Error ? e.stack : ""
    );
  }

  redirect(`/booking/success?booking_id=${booking.id}`);
}
