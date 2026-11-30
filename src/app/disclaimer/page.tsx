import { DiamondDivider } from "@/components/layout/signature";

export const metadata = {
  title: "Disclaimer — Maragel",
  description: "Disclaimer for Maragel, occult practitioner.",
};

export default function DisclaimerPage() {
  return (
    <main className="min-h-screen px-4 py-12">
      <div className="container max-w-2xl">
        <div className="section-eyebrow mb-2">Legal</div>
        <h1 className="font-serif font-semibold text-ink mb-2 leading-none">
          Disclaimer
        </h1>
        <DiamondDivider className="w-8 h-8 mb-4" />
        <p className="text-[12px] text-muted mb-10">
          Last updated: November 30, 2026.
        </p>

        <p className="section-desc">
          The services offered by Maragel are provided for spiritual and
          entertainment purposes only.
        </p>

        <h2 className="mt-12 mb-4">
          Not medical advice
        </h2>
        <p className="section-desc">
          We are not medical professionals. Our services are not a substitute
          for professional medical advice, diagnosis, or treatment. Always
          consult a qualified healthcare provider about any medical condition.
        </p>

        <h2 className="mt-12 mb-4">
          Not legal advice
        </h2>
        <p className="section-desc">
          We are not attorneys. Our services are not a substitute for
          professional legal advice.
        </p>

        <h2 className="mt-12 mb-4">
          Not financial advice
        </h2>
        <p className="section-desc">
          We are not financial advisors. Our services are not a substitute for
          professional financial advice.
        </p>

        <h2 className="mt-12 mb-4">
          No guaranteed outcomes
        </h2>
        <p className="section-desc">
          Spiritual and ritual work is inherently personal and subjective. We
          do not promise or guarantee any specific outcome, result, or
          experience.
        </p>

        <p className="mt-16 text-[11px] text-muted/60">
          Placeholder text — please have a qualified attorney review and adapt
          this disclaimer before launch.
        </p>
      </div>
    </main>
  );
}
