import { headers } from "next/headers";
import type { Stripe } from "stripe";
import { getStripe } from "@/lib/stripe";
import { createSupabaseServiceRole } from "@/lib/supabase/server";
import { getResend, FROM_EMAIL, ADMIN_EMAIL } from "@/lib/resend";

export const maxDuration = 60;

/**
 * Stripe webhook endpoint.
 * Verifies the signature, then on checkout.session.completed marks the booking
 * paid and sends confirmation + admin notification emails.
 */
export async function POST(req: Request) {
  const body = await req.text();
  const headerList = await headers();
  const signature = headerList.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("[webhook] signature verification failed:", err.message);
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.booking_id;
    const leadId = session.metadata?.lead_id;
    const service = session.metadata?.service;
    const customerEmail = session.customer_details?.email as string | undefined;

    if (!bookingId) {
      console.error("[webhook] no booking_id in session metadata");
      return new Response("No booking id", { status: 400 });
    }

    const supabase = createSupabaseServiceRole();

    // Mark booking paid
    const { error: updateError } = await supabase
      .from("bookings")
      .update({
        status: "paid",
        stripe_payment_intent_id: session.payment_intent as string,
      })
      .eq("id", bookingId);

    if (updateError) {
      console.error("[webhook] booking update error:", updateError);
      return new Response("Update failed", { status: 500 });
    }

    // Record payment
    await supabase.from("payments").insert([
      {
        booking_id: bookingId,
        stripe_payment_intent_id: session.payment_intent as string,
        amount_cents: session.amount_total ?? 0,
        currency: (session.currency || "usd") as string,
        status: "paid",
        received_at: new Date().toISOString(),
      },
    ]);

    // Fetch booking + lead for the emails
    const { data: booking } = await supabase
      .from("bookings")
      .select("*, leads(*)")
      .eq("id", bookingId)
      .single();

    // Client confirmation email
    if (customerEmail && booking) {
      try {
        await getResend().emails.send({
          from: FROM_EMAIL,
          to: customerEmail,
          subject: `Your booking is confirmed — ${booking.service_key}`,
          text: `Hi ${(booking as any).leads?.name || "there"},\n\nYour booking is confirmed.\n\nService: ${service}\nScheduled: ${booking.scheduled_at}\nTimezone: ${booking.timezone}\n\nWe'll be in touch shortly with session details.\n\nSave the date.`,
        });
      } catch (e) {
        console.error("[webhook] client email failed:", e);
      }
    }

    // Admin notification
    try {
      await getResend().emails.send({
        from: FROM_EMAIL,
        to: ADMIN_EMAIL,
        subject: `Paid booking — ${service}`,
        text: `A booking has been paid.\n\nClient: ${customerEmail}\nService: ${service}\nBooking ID: ${bookingId}\nPayment Intent: ${session.payment_intent}\nAmount: ${(session.amount_total ?? 0) / 100}`,
      });
    } catch (e) {
      console.error("[webhook] admin email failed:", e);
    }

    // Optional Telegram notification
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      try {
        await fetch(
          `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: process.env.TELEGRAM_CHAT_ID,
              text: `🔮 New paid booking\nService: ${service}\nClient: ${customerEmail}\nBooking ID: ${bookingId}`,
            }),
          }
        );
      } catch (e) {
        console.error("[webhook] telegram failed:", e);
      }
    }
  }

  return new Response("OK", { status: 200 });
}
