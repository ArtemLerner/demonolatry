import Link from "next/link";
import { Sigil } from "@/components/layout/signature";
import { SectionLabel } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";

export const dynamic = "force-dynamic";

export default async function BookingSuccess({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; booking_id?: string; provider?: string }>;
}) {
  const { booking_id, provider } = await searchParams;

  const isManual = provider === "manual";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 relative">
      <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
        <Sigil size="xl" animate strokeColor="var(--gold)" className="opacity-10" />
      </div>
      <div className="relative z-10 text-center max-w-md">
        <SectionLabel roman="Begin" />
        <DiamondDivider className="w-8 h-8 mx-auto mb-4" />
        <div className="mx-auto mb-8 w-20 h-20 rounded-full border border-gold flex items-center justify-center">
          <span className="text-gold font-serif font-bold text-4xl">✦</span>
        </div>
        <h1 className="font-serif font-semibold text-ink mb-2 leading-none">
          Booking received
        </h1>
        <p className="section-desc">
          Thank you. Your session is reserved and awaits payment confirmation.
        </p>

        {isManual && (
          <div className="mt-10 p-8 rounded border-hairline bg-surface text-left">
            <h2 className="font-serif font-semibold text-ink mb-4">
              Payment instructions
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              We’ve received your booking and will review it shortly. You will
              receive an email with payment details (Payoneer request link or
              bank transfer). Once payment is confirmed, your session is locked
              in.
            </p>
          </div>
        )}

        {booking_id && (
          <p className="mt-10 text-[12px] text-muted">
            Booking: {booking_id}
          </p>
        )}

        <Link href="/">
          <a
            className="inline-block px-8 py-3 rounded-md bg-crimson text-white text-sm font-medium hover:bg-crimson/90 transition-colors decoration-none min-h-[44px]"
          >
            Return home
          </a>
        </Link>
      </div>
    </main>
  );
}
