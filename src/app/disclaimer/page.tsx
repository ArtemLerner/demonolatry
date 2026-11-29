export const metadata = {
  title: "Disclaimer — [BRAND NAME]",
  description: "Disclaimer for [BRAND NAME].",
};

export default function DisclaimerPage() {
  return (
    <main className="min-h-screen px-4 py-10">
      <div className="container max-w-2xl">
        <h1 className="text-3xl font-serif font-semibold mb-6">Disclaimer</h1>
        <p className="text-ink-muted text-sm mb-4">
          Last updated: November 29, 2026.
        </p>

        <p className="text-ink-muted leading-relaxed mb-6">
          The services offered by [BRAND NAME] are provided for spiritual and
          entertainment purposes only.
        </p>

        <h2 className="text-xl font-serif font-semibold mt-8 mb-3">Not medical advice</h2>
        <p className="text-ink-muted leading-relaxed mb-6">
          We are not medical professionals. Our services are not a substitute
          for professional medical advice, diagnosis, or treatment. Always
          consult a qualified healthcare provider about any medical condition.
        </p>

        <h2 className="text-xl font-serif font-semibold mt-8 mb-3">Not legal advice</h2>
        <p className="text-ink-muted leading-relaxed mb-6">
          We are not attorneys. Our services are not a substitute for
          professional legal advice.
        </p>

        <h2 className="text-xl font-serif font-semibold mt-8 mb-3">Not financial advice</h2>
        <p className="text-ink-muted leading-relaxed mb-6">
          We are not financial advisors. Our services are not a substitute for
          professional financial advice.
        </p>

        <h2 className="text-xl font-serif font-semibold mt-8 mb-3">No guaranteed outcomes</h2>
        <p className="text-ink-muted leading-relaxed mb-6">
          Spiritual and ritual work is inherently personal and subjective. We
          do not promise or guarantee any specific outcome, result, or
          experience.
        </p>

        <p className="text-ink-muted text-xs text-ink-muted/60 mt-10">
          Placeholder text — please have a qualified attorney review and adapt
          this disclaimer before launch.
        </p>
      </div>
    </main>
  );
}
