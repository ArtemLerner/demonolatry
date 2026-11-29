"use client";

import { FadeInOnScroll } from "@/components/layout/fade-in";
import { Card } from "@/components/ui/card";

export default function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Book",
      desc: "Choose a service, pick a date and time, and tell me what you're working with.",
    },
    {
      step: "02",
      title: "Pay",
      desc: "Complete payment through your chosen method. No card details are stored here.",
    },
    {
      step: "03",
      title: "Session",
      desc: "We meet at your scheduled time. You'll receive a confirmation email with the details.",
    },
  ];

  return (
    <section id="how-it-works" className="relative section bg-surface/30 border-y border-ink-border/40">
      <div className="container relative">
        {/* Thin connecting line behind steps */}
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[1px] -ml-[0.5px] bg-ink-border/30" />
        <FadeInOnScroll delay={0.1}>
          <div className="section-eyebrow mb-2">How it works</div>
          <h2 className="text-5xl md:text-6xl font-serif font-semibold mb-2 leading-tight">
            Three steps, no guesswork
          </h2>
          <hr className="gold-divider mb-10" />
        </FadeInOnScroll>

        <div className="grid gap-8 md:grid-cols-3 items-start">
          {steps.map((step, i) => (
            <FadeInOnScroll key={step.step} delay={0.2 + i * 0.1}>
              <Card className="p-8 text-center">
                <div className="mx-auto mb-6 w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center relative">
                  <span className="text-gold font-serif font-bold text-xl relative z-10">
                    {step.step}
                  </span>
                </div>
                <h3 className="text-xl font-serif font-semibold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-foreground-muted text-sm leading-relaxed">
                  {step.desc}
                </p>
              </Card>
            </FadeInOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
