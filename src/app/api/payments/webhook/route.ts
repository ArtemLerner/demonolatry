import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createSupabaseServiceRole } from "@/lib/supabase/server";
import { getResend, getFromEmail, getAdminEmail } from "@/lib/resend";
import { getProvider } from "@/lib/payment";
import { rateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";
import { z } from "zod";

const WebhookResultSchema = z.object({
  externalId: z.string().min(1),
  status: z.enum(["paid", "cancelled", "refunded"]),
  idempotencyKey: z.string().nullable(),
  amountCents: z.number().nullable(),
});

export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function getClientIP(): Promise<string | undefined> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = h.get("x-real-ip");
  if (real) return real;
  return undefined;
}

/**
 * Universal payment webhook endpoint.
 * Provider is identified by ?provider=crypto query param.
 * Handles idempotent webhook processing: updates booking status and
 * sends notification emails only on genuine status transitions.
 *
 * Security:
 * - Webhook signature is verified by the provider before any state change.
 * - Amount paid is cross-checked against the booking price to prevent
 *   underpayment from being accepted as paid.
 * - Idempotency key is recorded so duplicate webhooks are safely skipped.
 * - Never logs full webhook bodies or secrets.
 */
export async function POST(req: NextRequest) {
  // Rate limit per IP (60 webhooks per minute per IP)
  const ip = await getClientIP();
  if (ip) {
    const limit = rateLimit(`webhook:${ip}`, 60, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
  }

  const url = new URL(req.url);
  const providerName = url.searchParams.get("provider") as string | undefined;

  if (!providerName) {
    return NextResponse.json({ error: "Missing provider" }, { status: 400 });
  }

  let provider;
  try {
    provider = getProvider(providerName);
  } catch {
    return NextResponse.json({ error: "Unknown provider" }, { status: 400 });
  }

  let result;
  try {
    result = await provider.verifyWebhook(req);
  } catch (err) {
    // Never log full webhook bodies or secrets — only a safe summary.
    console.error(
      `[webhook] verification failed for provider ${providerName}: ${err instanceof Error ? err.message : "invalid signature"}`
    );
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Validate the provider's verification result shape
  const parsed = WebhookResultSchema.safeParse(result);
  if (!parsed.success) {
    console.error(
      `[webhook] invalid result shape from provider ${providerName}`
    );
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
  result = parsed.data;

  const supabase = createSupabaseServiceRole();

  // Idempotency: if a payment with this idempotency key already exists, skip.
  // (external_id is unique on payments, so this is a fast no-op for retries.)
  if (result.idempotencyKey) {
    const { data: existing } = await supabase
      .from("payments")
      .select("external_id")
      .eq("idempotency_key", result.idempotencyKey)
      .single();
    if (existing) {
      return NextResponse.json({ ok: true, skipped: true });
    }
  }

  // Find booking by external_id
  const { data: booking, error: findError } = await supabase
    .from("bookings")
    .select("*, leads(*)")
    .eq("external_id", result.externalId)
    .single();

  if (findError || !booking) {
    console.error(
      `[webhook] booking not found for external_id ${result.externalId}`
    );
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  // Amount verification: the webhook-reported amount must match the booking price.
  // Crypto amounts can include minor rounding; allow up to ±1 cent tolerance.
  if (result.amountCents != null) {
    const expectedCents = booking.price_cents;
    const paidCents = result.amountCents;
    if (Math.abs(paidCents - expectedCents) > 1) {
      console.error(
        `[webhook] amount mismatch for booking ${booking.id}: expected ${expectedCents}¢, paid ${paidCents}¢`
      );
      return NextResponse.json(
        { error: "Amount does not match booking price" },
        { status: 409 }
      );
    }
  }

  // Idempotency: skip if already in target status
  if (booking.status === result.status) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  // Update booking status
  const { error: updateError } = await supabase
    .from("bookings")
    .update({
      status: result.status,
      updated_at: new Date().toISOString(),
      ...(result.status === "paid" ? { paid_at: new Date().toISOString() } : {}),
    })
    .eq("id", booking.id);

  if (updateError) {
    console.error(`[webhook] booking update error:`, updateError);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  // Upsert payment record (external_id is unique — duplicate webhooks are no-ops)
  await supabase.from("payments").upsert(
    {
      booking_id: booking.id,
      provider: providerName,
      amount_cents: result.amountCents ?? booking.price_cents,
      currency: "usd",
      status: result.status,
      external_id: result.externalId,
      idempotency_key: result.idempotencyKey ?? null,
      paid_at: result.status === "paid" ? new Date().toISOString() : null,
    },
    { onConflict: "external_id" }
  );

  const lead = (booking as { leads?: { name?: string | null; email?: string | null } }).leads;
  const clientEmail = lead?.email;

  // Send notification emails on genuine status change
  if (result.status === "paid" && clientEmail) {
    try {
      await getResend().emails.send({
        from: getFromEmail(),
        to: clientEmail,
        subject: `Your booking is confirmed — ${booking.service_key}`,
        text: `Hi ${lead?.name || "there"},\n\nYour booking is confirmed and payment received.\n\nService: ${booking.service_key}\nScheduled: ${booking.scheduled_at}\nTimezone: ${booking.timezone}\nBooking ID: ${booking.id}\n\nWe'll be in touch shortly with session details.\n\nSave the date.`,
      });
    } catch (e) {
      console.error(
        "[webhook] client email failed:",
        e instanceof Error ? e.message : String(e),
        e instanceof Error ? e.stack : ""
      );
    }
  }

  try {
    await getResend().emails.send({
      from: getFromEmail(),
      to: getAdminEmail(),
      subject: `Payment ${result.status} — ${booking.service_key}`,
      text: `Booking payment status changed to ${result.status}.\n\nClient: ${clientEmail}\nService: ${booking.service_key}\nBooking ID: ${booking.id}\nExternal ID: ${result.externalId}\nAmount: ${result.amountCents != null ? (result.amountCents / 100).toFixed(2) : "—"}`,
    });
  } catch (e) {
    console.error(
      "[webhook] admin email failed:",
      e instanceof Error ? e.message : String(e),
      e instanceof Error ? e.stack : ""
    );
  }

  return NextResponse.json({ ok: true });
}
