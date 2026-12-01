import type { Metadata } from "next";
import Hero from "@/components/sections/hero";
import About from "@/components/sections/about";
import Services from "@/components/sections/services";
import HowItWorks from "@/components/sections/how-it-works";
import Testimonials from "@/components/sections/testimonials";
import FAQ from "@/components/sections/faq";
import Begin from "@/components/sections/begin";
import Footer from "@/components/sections/footer";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: "Maragel — Spiritual Consultations & Ritual Guidance",
  description: SITE.description,
  openGraph: {
    title: "Maragel — Spiritual Consultations & Ritual Guidance",
    description: SITE.description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Maragel — Spiritual Consultations & Ritual Guidance",
    description: SITE.description,
  },
};

/**
 * Featured-answer block optimized for Google Featured Snippets and AI search
 * (GEO). Direct Q&A format with clear, concise answers that crawlers can
 * easily extract and cite.
 */
function FeaturedAnswer() {
  return (
    <section
      id="featured-answer"
      className="relative section bg-dark border border-hairline/30"
    >
      <div className="container py-12 md:py-16">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-serif font-semibold text-ink mb-4 leading-none">
            Frequently asked question
          </h2>
          <p className="text-lead text-muted leading-relaxed mb-8 max-w-2xl mx-auto">
            Is diagnostics required before a ritual?
          </p>
          <div className="bg-surface rounded p-6 md:p-8 border border-hairline/20 text-left">
            <p className="text-lead text-ink mb-4">
              Yes. Diagnostics are mandatory before any ritual. They cost $30
              and reveal what is actually happening — no guesswork, no
              unnecessary rituals, no wasted money. Nothing begins without
              diagnostics.
            </p>
            <p className="text-xs text-cream-muted uppercase tracking-widest">
              Maragel — practicing demonologist with 5+ years of experience
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <main id="content" className="min-h-screen relative pt-20">
      <Hero />
      <FeaturedAnswer />
      <About />
      <Services />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <Begin />
      <Footer />
    </main>
  );
}
