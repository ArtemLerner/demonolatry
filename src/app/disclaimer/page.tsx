export const metadata = {
  title: "Disclaimer — [BRAND NAME]",
  description: "Disclaimer for [BRAND NAME].",
};

export default function DisclaimerPage() {
  return (
    <main className="min-h-screen px-4 py-12">
      <div className="container max-w-2xl">
        <div className="section-eyebrow mb-2">Legal</div>
        <h1 className="text-5xl md:text-6xl font-serif font-semibold mb-4 leading-tight">
          Disclaimer
        </h1>
        <hr className="gold-divider mb-2" />
        <p className="text-sm text-foreground-dim mb-10">
          Last updated: November 29, 2026.
        </p>

        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          The services offered by [BRAND NAME] are provided for spiritual and
          entertainment purposes only.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          Not medical advice
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          We are not medical professionals. Our services are not a substitute
          for professional medical advice, diagnosis, or treatment. Always
          consult a qualified healthcare provider about any medical condition.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          Not legal advice
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          We are not attorneys. Our services are not a substitute for
          professional legal advice.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          Not financial advice
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          We are not financial advisors. Our services are not a substitute for
          professional financial advice.
        </p>

        <h2 className="text-3xl font-serif font-semibold mt-12 mb-4 leading-tight">
          No guaranteed outcomes
        </h2>
        <p className="text-lg text-foreground-muted leading-relaxed mb-8">
          Spiritual and ritual work is inherently personal and subjective. We
          do not promise or guarantee any specific outcome, result, or
          experience.
        </p>

        <p className="text-xs text-foreground-dim/60 mt-16">
          Placeholder text — please have a qualified attorney review and adapt
          this disclaimer before launch.
        </p>
      </div>
    </main>
  );
}
