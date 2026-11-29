"use client";

import { testimonials } from "@/data/testimonials";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { Card } from "@/components/ui/card";

export default function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="bg-ink-card/30 border-y border-ink-border/50">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <div className="section-eyebrow mb-2">Client words</div>
          <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-8 leading-tight">
            What people say
          </h2>
        </FadeInOnScroll>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <FadeInOnScroll key={i} delay={0.2 + i * 0.1}>
              <Card className="p-6">
                <div className="flex items-center gap-1 mb-3">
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
                <p className="text-ink-muted text-sm leading-relaxed mb-4 italic">
                  "{t.text}"
                </p>
                <p className="font-serif font-semibold text-sm text-foreground">
                  {t.name}
                </p>
                {t.role && (
                  <p className="text-xs text-ink-muted">{t.role}</p>
                )}
              </Card>
            </FadeInOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
