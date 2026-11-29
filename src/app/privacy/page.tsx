export const metadata = {
  title: "Privacy Policy — [BRAND NAME]",
  description: "Privacy policy for [BRAND NAME], occult practitioner.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen px-4 py-12">
      <div className="container max-w-2xl">
        <div className="section-eyebrow mb-2">Legal</div>
        <h1 className="text-5xl md:text-6xl font-serif font-semibold mb-4 leading-tight">
          Privacy Policy
        </h1>
        <hr className="gold-divider mb-2" />
        <p className="text-sm text-foreground-dim mb-10">
          Last updated: November 29, 2026.
        </p>

        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          This privacy policy describes how [BRAND NAME] ("we", "us", "our")
          collects, uses, and protects your personal information when you book
          a session or sign up for our newsletter.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          1. Information we collect
        </h2>
        <ul className="list-disc list-inside text-lg text-foreground-muted leading-relaxed mb-8 space-y-3">
          <li>Name, email address, and optional phone number (booking form).</li>
          <li>Preferred service, date/time, timezone, and a short message.</li>
          <li>IP address hash (for consent and abuse prevention, not stored in plaintext).</li>
          <li>External payment reference (invoice id); card details are never stored by us.</li>
          <li>UTM parameters (for marketing attribution, optional).</li>
        </ul>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          2. How we use your information
        </h2>
        <ul className="list-disc list-inside text-lg text-foreground-muted leading-relaxed mb-8 space-y-3">
          <li>To schedule and confirm your session.</li>
          <li>To send payment receipts and session reminders.</li>
          <li>To send newsletter communications (only if you consent).</li>
          <li>To prevent fraud and abuse (rate limiting, honeypot).</li>
        </ul>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          3. Your rights (CCPA-style)
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          You may request access to your data, correction, or deletion at any
          time by emailing{" "}
          <a href="mailto:hello@example.com" className="text-gold hover:underline">
            hello@example.com
          </a>
          . We will verify your identity and delete your personal data within 30
          days, except where retention is required by law.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          4. Data retention
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          Booking records are retained for 7 years for tax and dispute
          purposes. Newsletter subscribers are retained until they unsubscribe.
          IP hashes are retained for 90 days.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          5. Cookies and analytics
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          We use a session cookie for admin login only. Analytics and the
          TikTok Pixel are only loaded after you give cookie consent. You can
          manage consent via the cookie banner on the homepage.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          6. Children
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          Our services are not directed at persons under 18. We do not knowingly
          collect personal data from minors.
        </p>

        <p className="text-xs text-foreground-dim/60 mt-16">
          Placeholder text — please have a qualified attorney review and adapt
          this policy before launch.
        </p>
      </div>
    </main>
  );
}
