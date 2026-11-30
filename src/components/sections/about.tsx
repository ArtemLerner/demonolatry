"use client";

import * as React from "react";
import { SectionLabel } from "@/components/layout/signature";
import { HairlineFrame } from "@/components/layout/signature";
import { DropCap } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import { CandleFlame } from "@/components/layout/signature";
import { Sigil } from "@/components/layout/signature";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { ABOUT } from "@/content/sections/about";

export default function About() {
  return (
    <section id="about" className="relative section">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <div className="text-center md:text-left max-w-3xl mx-auto">
            <SectionLabel roman={ABOUT.roman} />
            <h2 className="font-serif font-semibold text-ink leading-none mb-4">
              {ABOUT.head}
            </h2>
            <DiamondDivider className="w-8 h-8 mb-6 mx-auto md:mx-0" />

            <p className="drop-cap text-lead text-ink leading-relaxed mb-6">
              {ABOUT.body1}
            </p>
            <p className="text-lead text-ink leading-relaxed mb-8">
              {ABOUT.body2}
            </p>

            <div className="flex items-center justify-center md:justify-start gap-3 text-xs text-muted uppercase tracking-widest mb-12">
              <span className="w-1.5 h-1.5 rounded-full bg-crimson" />
              <span>{ABOUT.statLabel}</span>
            </div>

            <div className="relative pl-8 italic text-lead text-muted leading-relaxed mb-12">
              <span className="absolute -left-4 -top-1 text-gold text-4xl font-serif font-bold">
                “
              </span>
              {ABOUT.pullQuote}
            </div>

            <HairlineFrame className="aspect-square max-w-[20rem] mx-auto mb-12">
              <div className="flex h-full items-center justify-center p-4">
                <div className="flex flex-col items-center gap-3">
                  <Sigil size="lg" className="opacity-15" />
                  <span className="text-xs font-serif italic text-muted">
                    "The work is silent until it is summoned."
                  </span>
                </div>
              </div>
            </HairlineFrame>

            <div className="flex items-center justify-center gap-2 text-[10px] text-muted uppercase tracking-widest">
              <CandleFlame className="w-3 h-3" />
              <span>Private &amp; deliberate</span>
            </div>
          </div>
        </FadeInOnScroll>
      </div>
    </section>
  );
}
