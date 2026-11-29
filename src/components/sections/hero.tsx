"use client";

import { Link } from "@/components/ui/link";
import { Button } from "@/components/ui/button";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { SigilOrnament } from "@/components/layout/ornament";
import { CandleFlicker } from "@/components/layout/ornament";
import { ScrollIndicator } from "@/components/ui/scroll-indicator";

export default function Hero() {
  return (
    <section className="relative min-h-[75vh] flex flex-col justify-center items-center overflow-hidden" aria-label="Hero">
      {/* Ornamental background elements */}
      <div className="absolute top-1/4 left-1/4 -z-10">
        <SigilOrnament size="lg" className="opacity-30" />
      </div>
      <div className="absolute bottom-1/4 right-1/4 -z-10">
        <SigilOrnament size="lg" className="opacity-20 rotate-180" />
      </div>

      <div className="container relative z-10 text-center px-4">
        <FadeInOnScroll delay={0.1}>
          <span className="section-eyebrow block mb-2">{process.env.NEXT_PUBLIC_SITE_NAME || "[BRAND NAME]"}</span>
          <h1 className="text-4xl md:text-6xl font-serif font-semibold text-foreground mb-4 tracking-tight text-balance">
            Occult practitioner.<br />
            Demonolatry &amp; ritual work.
          </h1>
          <p className="text-lg md:text-xl text-ink-muted mb-8 max-w-2xl mx-auto text-balance">
            Private consultations, deep readings, and guided ritual work for
            seekers who arrive ready to commit.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <CandleFlicker className="group">
              <Button
                variant="primary"
                size="large"
                asChild
                className="w-full sm:w-auto px-8 py-3"
              >
                <Link href="/booking" className="text-white underline decoration-none">
                  Book a session
                </Link>
              </Button>
            </CandleFlicker>
            <Button variant="outline" asChild className="w-full sm:w-auto px-6 py-3">
              <Link href="#newsletter">Join the newsletter</Link>
            </Button>
          </div>
          <ScrollIndicator />
        </FadeInOnScroll>
      </div>
    </section>
  );
}
