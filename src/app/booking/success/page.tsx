import type { Metadata } from "next";
import Link from "next/link";
import { Sigil } from "@/components/layout/signature";
import { SectionLabel } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import Footer from "@/components/sections/footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Бронирование принято — Maragel",
  description: "Ваше бронирование принято. Maragel свяжется с вами в течение 24 часов.",
  robots: { index: false, follow: false },
};

export default async function BookingSuccess({
  searchParams,
}: {
  searchParams: Promise<{ booking_id?: string }>;
}) {
  const { booking_id } = await searchParams;

  return (
    <main id="content" className="min-h-screen relative pt-20 bg-ink-bg text-ink">
      {/* Decorative sigil in the corner, like the hero section */}
      <div className="absolute top-0 right-0 -z-10 w-96 h-96 flex items-end justify-end pointer-events-none">
        <Sigil size="xl" animate strokeColor="var(--gold)" className="opacity-10" />
      </div>

      <div className="container">
        {/* Header section */}
        <div className="text-center mb-12">
          <SectionLabel roman="Begin" />
          <DiamondDivider className="w-8 h-8 mx-auto mb-4" />

          <div className="inline-block w-24 h-24 rounded-full border border-gold/30 bg-surface flex items-center justify-center shadow-[0_0_30px_rgba(212,116,86,0.2)] mx-auto mb-6">
            <span className="text-gold font-serif font-bold text-5xl">✦</span>
          </div>

          <h1 className="font-serif font-semibold text-ink mb-3 leading-none text-3xl md:text-4xl">
            Booking received
          </h1>
          <p className="text-cream-muted text-lg max-w-md mx-auto mb-10 leading-relaxed">
            Thank you for your booking. Maragel will contact you within 24 hours
            via WhatsApp or email to discuss your service and payment details.
          </p>
        </div>

        {/* Booking card */}
        <div className="mb-10 rounded border border-hairline/30 bg-surface p-8 shadow-[0_0_40px_rgba(0,0,0,0.4)]">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-hairline/20">
            <div className="w-10 h-10 rounded bg-crimson/10 flex items-center justify-center text-crimson">
              <span className="text-[12px] font-serif font-bold">#{booking_id}</span>
            </div>
            <div>
              <h2 className="text-ink font-serif font-semibold text-lg leading-none">
                Booking received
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
                Status
              </span>
              <span className="text-xs font-medium text-gold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-gold/20" />
                Awaiting contact
              </span>
            </div>
          </div>
        </div>

        {/* What happens next */}
        <div className="mb-10 rounded border border-gold/20 bg-gold/5 p-8">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded bg-gold flex items-center justify-center text-ink flex-shrink-0">
              <span className="text-[10px] font-bold">📱</span>
            </div>
            <div>
              <h3 className="text-ink font-serif font-semibold text-lg mb-1">
                What happens next
              </h3>
              <p className="text-sm text-cream-muted leading-relaxed">
                Maragel will reach out to you personally within 24 hours via
                WhatsApp or email to confirm your service, discuss payment
                options, and answer any questions you may have.
              </p>
            </div>
          </div>
        </div>

        {/* Return home */}
        <div className="w-full flex flex-col gap-3">
          <Link href="/">
            <a
              className="inline-block px-8 py-4 rounded bg-crimson text-white text-sm font-medium text-center hover:bg-crimson/90 transition-colors decoration-none min-h-[44px] w-fit"
            >
              Return home
            </a>
          </Link>
        </div>

        <p className="mt-8 text-[10px] text-cream-muted/50 text-center">
          Maragel • Spiritual consultations &amp; ritual guidance
        </p>
      </div>

      <Footer />
    </main>
  );
}
