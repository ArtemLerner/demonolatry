"use client";

import Link from "next/link";
import { SectionLabel } from "@/components/layout/signature";
import { HairlineFrame } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import { Sigil } from "@/components/layout/signature";
import { Button } from "@/components/ui/button";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { cn } from "@/lib/utils";
import { SERVICES } from "@/config/services";
import { formatPrice } from "@/lib/utils-price";
import { SESSIONS } from "@/content/sections/sessions";

export default function Sessions() {
  return (
    <section id="services" className="relative section">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <SectionLabel roman={SESSIONS.roman} />
          <h2 className="font-serif font-semibold text-ink leading-none mb-2">
            {SESSIONS.head}
          </h2>
          <DiamondDivider className="w-8 h-8 mb-4" />
          <p className="section-desc">{SESSIONS.sub}</p>
        </FadeInOnScroll>

        <div className="grid gap-8 md:grid-cols-3 items-stretch">
          {SERVICES.map((service, i) => {
            const isMiddle = i === 1;
            return (
              <FadeInOnScroll
                key={service.key}
                delay={0.2 + i * 0.1}
                className="flex flex-col"
              >
                <HairlineFrame
                  className={cn(
                    "flex flex-col min-h-[420px]",
                    isMiddle ? "border-gold/60" : "border-hairline",
                    "group hover:border-gold hover:shadow-glow transition-all duration-300"
                  )}
                >
                  <div className="p-8 flex flex-col">
                    <div className="mb-6 flex items-center gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                      <Sigil size="sm" className="opacity-50" />
                      <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                        {service.key}
                      </span>
                    </div>
                    <h3 className="font-serif font-semibold text-ink mb-3 leading-tight">
                      {service.name}
                    </h3>
                    <p className="text-lead text-muted leading-relaxed mb-8 flex-grow">
                      {service.description}
                    </p>
                    <div className="p-10 border-t border-hairline/50 flex flex-col gap-4">
                      {isMiddle && (
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-gold mb-3 block">
                          {SESSIONS.mostChosen}
                        </span>
                      )}
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-serif font-bold text-ink">
                          ${formatPrice(service.price)}
                        </span>
                        <span className="text-xs text-muted uppercase tracking-widest">
                          • {service.durationMin} min
                        </span>
                      </div>
                      <Link
                        href={`/booking?service=${service.key}`}
                        passHref
                        legacyBehavior
                      >
                        <Button
                          variant="primary"
                          className="w-full py-3 text-sm font-medium"
                        >
                          Book this service
                        </Button>
                      </Link>
                    </div>
                  </div>
                </HairlineFrame>
              </FadeInOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
