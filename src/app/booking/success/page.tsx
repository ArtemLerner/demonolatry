import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function BookingSuccess({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; booking_id?: string; provider?: string }>;
}) {
  const { booking_id, provider } = await searchParams;

  const isManual = provider === "manual";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-6 w-16 h-16 rounded-full border border-gold flex items-center justify-center">
          <span className="text-gold font-serif font-bold text-2xl">✦</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-serif font-semibold mb-4">
          Booking received
        </h1>
        <p className="text-ink-muted mb-6">
          Thank you. Your session is reserved and awaits payment confirmation.
        </p>

        {isManual && (
          <div className="mb-6 p-4 rounded-xl border border-ink-border bg-ink-card/50 text-left">
            <h2 className="font-serif font-semibold text-sm mb-3 text-foreground">
              Payment instructions
            </h2>
            <p className="text-[13px] text-ink-muted leading-relaxed">
              We’ve received your booking and will review it shortly. You will
              receive an email with payment details (Payoneer request link or
              bank transfer). Once payment is confirmed, your session is
              locked in.
            </p>
          </div>
        )}

        {booking_id && (
          <p className="text-[12px] text-ink-muted mb-6">
            Booking: {booking_id}
          </p>
        )}

        <Link href="/">
          <a className="inline-block px-6 py-2.5 rounded-md bg-crimson text-white text-sm font-medium hover:bg-crimson/90 transition-colors decoration-none">
            Return home
          </a>
        </Link>
      </div>
    </main>
  );
}
