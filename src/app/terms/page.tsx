export const metadata = {
  title: "Terms of Service — [BRAND NAME]",
  description: "Terms of service for [BRAND NAME].",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen px-4 py-12">
      <div className="container max-w-2xl">
        <div className="section-eyebrow mb-2">Legal</div>
        <h1 className="text-5xl md:text-6xl font-serif font-semibold mb-4 leading-tight">
          Terms of Service
        </h1>
        <hr className="gold-divider mb-2" />
        <p className="text-sm text-foreground-dim mb-10">
          Last updated: November 29, 2026.
        </p>

        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          Welcome to [BRAND NAME]. By booking a session or using this website,
          you agree to these terms. Please read them carefully.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          1. Services
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          We provide spiritual consultations, readings, and ritual guidance for
          entertainment and spiritual purposes. All bookings are subject to
          availability.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          2. Booking and payment
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          Payment is processed through your chosen payment method (crypto via
          NOWPayments, or bank / Payoneer transfer). A booking is confirmed only
          once payment is received and verified. We may cancel or reschedule a
          booking with notice and offer a refund or alternative time.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          3. Cancellations and refunds
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          You may cancel or reschedule up to 24 hours before your session for a
          full refund. Cancellations within 24 hours are non-refundable at our
          discretion.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          4. No guarantees
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          Outcomes are not guaranteed. This work is spiritual and for
          entertainment purposes only.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          5. Limitation of liability
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          To the fullest extent permitted by law, [BRAND NAME] is not liable
          for any indirect, incidental, or consequential damages arising from
          your use of our services.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          6. Governing law
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          These terms are governed by the laws of the State of [STATE], USA.
        </p>

        <p className="text-xs text-foreground-dim/60 mt-16">
          Placeholder text — please have a qualified attorney review and adapt
          these terms before launch.
        </p>
      </div>
    </main>
  );
}
