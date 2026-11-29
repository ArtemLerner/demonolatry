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
        <div className="mx-auto mb-8 w-20 h-20 rounded-full border border-gold flex items-center justify-center">
          <span className="text-gold font-serif font-bold text-3xl">✦</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-serif font-semibold mb-6 leading-tight">
          Booking received
        </h1>
        <p className="text-lg text-foreground-muted mb-10 max-w-md mx-auto leading-relaxed">
          Thank you. Your session is reserved and awaits payment confirmation.
        </p>

        {isManual && (
          <div className="mb-10 p-8 rounded-2xl border border-ink-border bg-surface text-left">
            <h2 className="text-xl font-serif font-semibold mb-4 text-foreground">
              Payment instructions
            </h2>
            <p className="text-sm text-foreground-muted leading-relaxed">
              We’ve received your booking and will review it shortly. You will
              receive an email with payment details (Payoneer request link or
              bank transfer). Once payment is confirmed, your session is locked
              in.
            </p>
          </div>
        )}

        {booking_id && (
          <p className="text-[12px] text-foreground-dim mb-10">
            Booking: {booking_id}
          </p>
        )}

        <Link href="/">
          <a className="inline-block px-8 py-3 rounded-md bg-crimson text-white text-sm font-medium hover:bg-crimson/90 transition-colors decoration-none">
            Return home
          </a>
        </Link>
      </div>
    </main>
  );
}
