"use client";

import { testimonials } from "@/data/testimonials";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { Card } from "@/components/ui/card";

export default function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="relative section">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <div className="section-eyebrow mb-2">Client words</div>
          <h2 className="text-5xl md:text-6xl font-serif font-semibold mb-2 leading-tight">
            What people say
          </h2>
          <hr className="gold-divider mb-10" />
        </FadeInOnScroll>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <FadeInOnScroll key={i} delay={0.2 + i * 0.1}>
              <Card className="p-8">
                <div className="flex items-center gap-1 mb-5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className="text-[12px]"
                      aria-hidden="true"
                    >
                      {star <= t.rating ? "★" : "☆"}
                    </span>
                  ))}
                </div>
                <p className="text-lg text-foreground-muted leading-relaxed mb-6 italic">
                  "{t.text}"
                </p>
                <p className="text-base font-serif font-semibold text-foreground">
                  {t.name}
                </p>
                {t.role && (
                  <p className="text-xs text-foreground-dim uppercase tracking-widest mt-1">
                    {t.role}
                  </p>
                )}
              </Card>
            </FadeInOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
