"use client";

import { Link } from "@/components/ui/link";
import { Button } from "@/components/ui/button";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { SigilOrnament } from "@/components/layout/ornament";
import { CandleFlicker } from "@/components/layout/ornament";
import { ScrollIndicator } from "@/components/ui/scroll-indicator";

export default function Hero() {
  return (
    <section className="relative min-h-[70vh] flex flex-col justify-center items-center overflow-hidden" aria-label="Hero">
      {/* Ornamental background elements — subtle, atmospheric */}
      <div className="absolute top-1/5 left-1/6 -z-10 w-48 h-48 rounded-full border border-gold/10 opacity-40 animate-[spin_20s_linear_infinite]" />
      <div className="absolute bottom-1/5 right-1/6 -z-10 w-40 h-40 rounded-full border border-crimson/10 opacity-30 animate-[spin_16s_linear_infinite_reverse]" />
      <div className="absolute top-1/3 left-1/10 -z-10">
        <SigilOrnament size="lg" className="opacity-20" />
      </div>

      <div className="container relative z-10 text-center px-4">
        <FadeInOnScroll delay={0.1}>
          <span className="section-eyebrow block mb-2">{process.env.NEXT_PUBLIC_SITE_NAME || "[BRAND NAME]"}</span>
          <h1 className="text-5xl md:text-6xl font-serif font-semibold text-foreground mb-6 leading-tight text-balance">
            Occult practitioner.<br />
            Demonolatry &amp; ritual work.
          </h1>
          <p className="text-lg md:text-xl text-foreground-muted mb-10 max-w-2xl mx-auto leading-relaxed">
            Private consultations, deep readings, and guided ritual work for
            seekers who arrive ready to commit.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <CandleFlicker className="group">
              <Button
                variant="primary"
                size="large"
                asChild
                className="px-10 py-3.5 text-base"
              >
                <Link href="/booking" className="text-white underline decoration-none">
                  Book a session
                </Link>
              </Button>
            </CandleFlicker>
          </div>
          <ScrollIndicator />
        </FadeInOnScroll>
      </div>
    </section>
  );
}
