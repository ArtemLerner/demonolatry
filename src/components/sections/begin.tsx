"use client";

import Link from "next/link";
import { SectionLabel } from "@/components/layout/signature";
import { HairlineFrame } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import { Sigil } from "@/components/layout/signature";
import { Button } from "@/components/ui/button";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { cn } from "@/lib/utils";
import { BEGIN } from "@/content/sections/begin";

export default function Begin() {
  return (
    <section id="begin" className="relative section">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <div className="text-center">
            <SectionLabel roman="Begin" />
            <h2 className="font-serif font-semibold text-ink leading-none mb-4">
              {BEGIN.head}
            </h2>
            <DiamondDivider className="w-8 h-8 mx-auto mb-4" />
            <p className="section-desc">{BEGIN.sub}</p>
          </div>
        </FadeInOnScroll>

        <FadeInOnScroll delay={0.2}>
          <HairlineFrame className="max-w-2xl mx-auto p-8 md:p-12">
            <div className="grid gap-8 md:grid-cols-2 items-center">
              <div className="flex flex-col gap-4">
                <h3 className="font-serif font-semibold text-ink text-xl md:text-2xl leading-tight">
                  Reserve your working
                </h3>
                <p className="text-lead text-muted leading-relaxed">
                  Pick a service, choose your date and time, and complete
                  payment through your chosen method. Your card details never
                  touch this site.
                </p>
                <div className="flex items-center gap-3 text-xs text-muted uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-crimson" />
                  <span>Response within 24 hours</span>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 p-3 rounded border-hairline bg-surface-2">
                  <Sigil size="md" className="opacity-20" />
                  <span className="font-serif font-semibold text-ink">
                    {BEGIN.crypto}
                  </span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded border-hairline bg-surface-2">
                  <CandleFlame className="w-4 h-4" />
                  <span className="font-serif font-semibold text-ink">
                    {BEGIN.bank}
                  </span>
                </div>
                <Link
                  href="/booking"
                  className="font-serif font-semibold text-gold no-underline hover:underline hover:decoration-gold transition-all"
                >
                  {BEGIN.cta} →
                </Link>
              </div>
            </div>
          </HairlineFrame>
        </FadeInOnScroll>
      </div>
    </section>
  );
}

function CandleFlame({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M 10 2 Q 7 2 7 8 Q 7 14 10 14 Q 13 14 13 8 Q 13 2 10 2 Z" fill="var(--gold)" />
    </svg>
  );
}
