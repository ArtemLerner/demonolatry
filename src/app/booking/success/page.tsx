import Link from "next/link";
import { Sigil } from "@/components/layout/signature";
import { SectionLabel } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";

export const dynamic = "force-dynamic";

export default async function BookingSuccess({
  searchParams,
}: {
  searchParams: Promise<{
    session_id?: string;
    booking_id?: string;
    provider?: string;
    email_error?: string;
  }>;
}) {
  const { booking_id, provider, email_error } = await searchParams;

  const isManual = provider === "manual";
  const isCrypto = provider === "crypto";
  const emailFailed = Boolean(email_error);

  return (
    <main className="min-h-screen flex flex-col relative bg-ink-bg text-ink">
      <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
        <Sigil size="xl" animate strokeColor="var(--gold)" className="opacity-10" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center px-6 py-12 max-w-2xl mx-auto">
        <SectionLabel roman="Begin" />
        <DiamondDivider className="w-8 h-8 mx-auto mb-6" />

        <div className="mx-auto mb-10 w-24 h-24 rounded-full border border-gold/30 bg-surface flex items-center justify-center shadow-[0_0_30px_rgba(212,116,86,0.2)]">
          <span className="text-gold font-serif font-bold text-5xl">✦</span>
        </div>

        <h1 className="font-serif font-semibold text-ink mb-3 leading-none text-center text-3xl md:text-4xl">
          Booking received
        </h1>
        <p className="text-cream-muted text-center text-lg max-w-md mx-auto mb-10 leading-relaxed">
          Your session is reserved and awaits payment confirmation.
        </p>

        {/* Booking card */}
        <div className="w-full mb-10 rounded border border-hairline/30 bg-surface p-8 shadow-[0_0_40px_rgba(0,0,0,0.4)]">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-hairline/20">
            <div className="w-10 h-10 rounded bg-crimson/10 flex items-center justify-center text-crimson">
              <span className="text-[12px] font-serif font-bold">#{booking_id}</span>
            </div>
            <div>
              <h2 className="text-ink font-serif font-semibold text-lg leading-none">
                Confirmed &amp; Awaiting Payment
              </h2>
              <p className="text-[11px] text-cream-muted tracking-widest uppercase">
                Booking reference
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="flex justify-between items-center p-3 rounded bg-dark/20 border border-hairline/10">
              <span className="text-xs text-cream-muted uppercase tracking-wider">
                Service
              </span>
              <span className="text-sm text-ink font-medium">
                Occult Consultation &amp; Ritual Guidance
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded bg-dark/20 border border-hairline/10">
              <span className="text-xs text-cream-muted uppercase tracking-wider">
                Payment method
              </span>
              <span
                className={`text-xs font-medium flex items-center gap-2 ${
                  isCrypto
                    ? "text-gold"
                    : "text-cream-muted"
                }`}
              >
                {isCrypto ? "Crypto (USDT / BTC)" : "Bank / Payoneer"}
                {isCrypto && (
                  <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                )}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded bg-dark/20 border border-hairline/10">
              <span className="text-xs text-cream-muted uppercase tracking-wider">
                Status
              </span>
              <span className="text-xs font-medium text-gold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-gold/20" />
                Awaiting payment
              </span>
            </div>
          </div>
        </div>

        {emailFailed && (
          <div className="w-full mb-10 rounded border border-crimson/30 bg-crimson-surface/10 p-8">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded bg-crimson flex items-center justify-center text-white flex-shrink-0">
                <span className="text-[10px] font-bold">⚠</span>
              </div>
              <div>
                <h3 className="text-ink font-serif font-semibold text-lg mb-1">
                  Email не удалось отправить
                </h3>
                <p className="text-sm text-crimson leading-relaxed">
                  {email_error}
                </p>
                <p className="text-sm text-cream-muted mt-2">
                  Бронирование сохранено, но подтверждение на почту не ушло.
                  Проверьте переменные FROM_EMAIL / ADMIN_EMAIL в панели Vercel.
                </p>
              </div>
            </div>
          </div>
        )}

        {isManual && (
          <div className="w-full mb-10 rounded border border-crimson/20 bg-crimson-surface/10 p-8">
            <div className="flex items-start gap-4 mb-5">
              <div className="w-8 h-8 rounded bg-crimson flex items-center justify-center text-white flex-shrink-0">
                <span className="text-[10px] font-bold">💳</span>
              </div>
              <div>
                <h3 className="text-ink font-serif font-semibold text-lg mb-1">
                  Payment instructions
                </h3>
                <p className="text-sm text-cream-muted leading-relaxed">
                  We’ve received your booking and will review it shortly. You’ll
                  receive an email with payment details (Payoneer request link or
                  bank transfer). Once payment is confirmed, your session is
                  locked in.
                </p>
              </div>
            </div>
          </div>
        )}

        {isCrypto && (
          <div className="w-full mb-10 rounded border border-gold/20 bg-gold/5 p-8">
            <div className="flex items-start gap-4 mb-5">
              <div className="w-8 h-8 rounded bg-gold flex items-center justify-center text-ink flex-shrink-0">
                <span className="text-[10px] font-bold">⟠</span>
              </div>
              <div>
                <h3 className="text-ink font-serif font-semibold text-lg mb-1">
                  Complete crypto payment
                </h3>
                <p className="text-sm text-cream-muted leading-relaxed">
                  You’re being redirected to the NOWPayments invoice to complete
                  your payment in crypto. Once confirmed, your session is locked
                  in and you’ll receive a confirmation email.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="w-full flex flex-col gap-3">
          <Link href="/">
            <a
              className="inline-block px-8 py-4 rounded bg-crimson text-white text-sm font-medium text-center hover:bg-crimson/90 transition-colors decoration-none min-h-[44px]"
            >
              Return home
            </a>
          </Link>
        </div>

        <p className="mt-8 text-[10px] text-cream-muted/50 text-center">
          Maragel • Spiritual consultations &amp; ritual guidance
        </p>
      </div>
    </main>
  );
}
