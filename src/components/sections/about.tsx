"use client";

import Image from "next/image";
import { SectionLabel } from "@/components/layout/signature";
import { HairlineFrame } from "@/components/layout/signature";
import { DropCap } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import { CandleFlame } from "@/components/layout/signature";
import { Sigil } from "@/components/layout/signature";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { cn } from "@/lib/utils";
import { ABOUT } from "@/content/sections/about";

export default function About() {
  return (
    <section id="about" className="relative section">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <div className="grid gap-12 md:grid-cols-12 items-start">
            {/* Left column: text — offset to right side for asymmetry */}
            <div className={cn("md:col-span-6 md:col-start-7", "flex flex-col gap-6")}>
              <SectionLabel roman={ABOUT.roman} />
              <h2 className="font-serif font-semibold text-ink leading-none mb-4">
                {ABOUT.head}
              </h2>
              <DiamondDivider className="w-8 h-8 mb-6" />

              <p className="drop-cap text-lead text-ink leading-relaxed mb-6">
                {ABOUT.body1}
              </p>
              <p className="text-lead text-ink leading-relaxed mb-8">
                {ABOUT.body2}
              </p>

              <div className="flex items-center gap-3 text-xs text-muted uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-crimson" />
                <span>{ABOUT.statLabel}</span>
              </div>
            </div>

            {/* Right column: image + pull-quote + framed sigil */}
            <div className={cn("md:col-span-6 md:col-start-1", "flex flex-col gap-6 relative")}>
              <div className="relative group h-[550px] md:h-[700px]">
                <Image
                  src="/Amor-amarre-fé.jpg"
                  alt="Ritual working — candles and sigil on the table"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="rounded border border-hairline/50 object-cover group-hover:scale-[1.02] transition-transform duration-700"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-paper via-transparent to-transparent opacity-60" />
              </div>

              <div className="relative pl-8 italic text-lead text-muted leading-relaxed">
                <span className="absolute -left-4 -top-1 text-gold text-4xl font-serif font-bold">
                  “
                </span>
                {ABOUT.pullQuote}
              </div>

              <HairlineFrame className="aspect-square max-w-[20rem] mx-auto">
                <div className="flex h-full items-center justify-center p-4">
                  <div className="flex flex-col items-center gap-3">
                    <Sigil size="lg" className="opacity-15" />
                    <span className="text-xs font-serif italic text-muted">
                      "The work is silent until it is summoned."
                    </span>
                  </div>
                </div>
              </HairlineFrame>

              <div className="flex items-center justify-end gap-2">
                <CandleFlame className="w-3 h-3" />
                <span className="text-[10px] text-muted uppercase tracking-widest">
                  Private & deliberate
                </span>
              </div>
            </div>
          </div>
        </FadeInOnScroll>
      </div>
    </section>
  );
}
