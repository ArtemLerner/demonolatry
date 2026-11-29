"use client";

import * as React from "react";
import { testimonials } from "@/data/testimonials";
import { SectionLabel } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { cn } from "@/lib/utils";
import { VOICES } from "@/content/sections/voices";

export default function Testimonials() {
  if (testimonials.length === 0) return null;

  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const t = testimonials[active];

  return (
    <section id="testimonials" className="relative section">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <SectionLabel roman={VOICES.roman} />
          <h2 className="font-serif font-semibold text-ink leading-none mb-2">
            {VOICES.head}
          </h2>
          <DiamondDivider className="w-8 h-8 mb-4" />
        </FadeInOnScroll>

        <FadeInOnScroll delay={0.2} className="relative">
          <div className="max-w-2xl mx-auto text-center">
            <div className="relative min-h-[200px]">
              <motionQuote
                className={cn(
                  "absolute inset-0 opacity-0 transition-opacity duration-800",
                  active === 0 ? "opacity-100 relative" : ""
                )}
              />
              {t && (
                <blockquote
                  className="relative text-4xl md:text-5xl font-serif font-medium text-ink italic leading-none mb-6"
                >
                  “{t.text}”
                </blockquote>
              )}
              <p className="font-serif font-semibold text-ink">
                {t ? t.name : ""}
              </p>
              {t?.role && (
                <p className="text-xs text-muted uppercase tracking-widest mt-1">
                  {t.role}
                </p>
              )}
            </div>

            {/* Dots navigation */}
            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    active === i ? "bg-gold" : "bg-hairline hover:bg-gold/40"
                  )}
                  aria-label={`Testimonial ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </FadeInOnScroll>
      </div>
    </section>
  );
}
