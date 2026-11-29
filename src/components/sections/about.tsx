"use client";

import { FadeInOnScroll } from "@/components/layout/fade-in";
import { SigilOrnament } from "@/components/layout/ornament";

export default function About() {
  return (
    <section id="about" className="relative section">
      <div className="container">
        <div className="grid gap-10 md:grid-cols-2 items-center">
          <div className="order-2 md:order-1">
            <FadeInOnScroll delay={0.1}>
              <div className="section-eyebrow mb-2">About</div>
              <h2 className="text-5xl md:text-6xl font-serif font-semibold mb-6 leading-tight">
                Who this practice is for
              </h2>
              <hr className="gold-divider mb-6" />
              <p className="text-lg text-foreground-muted leading-relaxed mb-6">
                I am an occult practitioner working in demonolatry and ritual
                guidance. My workings are private, deliberate, and directed —
                not performance, not spectacle.
              </p>
              <p className="text-lg text-foreground-muted leading-relaxed mb-8">
                This site is for seekers in the USA who want a direct line to a
                consultation or reading, booked in as few taps as possible. All
                sessions are spiritual and entertainment services; they do not
                replace medical, legal, or financial advice.
              </p>
              <div className="flex items-center gap-3 text-sm text-foreground-muted">
                <span className="w-1.5 h-1.5 rounded-full bg-crimson" />
                <span>Response within 24 hours</span>
              </div>
            </FadeInOnScroll>
          </div>
          <div className="order-1 md:order-2">
            <FadeInOnScroll delay={0.3}>
              <div className="relative h-72 md:h-80 rounded-2xl border border-ink-border bg-surface overflow-hidden flex items-center justify-center">
                <SigilOrnament size="lg" className="opacity-15" />
                <span className="text-foreground-muted text-lg font-serif italic">
                  "The work is silent until it is summoned."
                </span>
              </div>
            </FadeInOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
