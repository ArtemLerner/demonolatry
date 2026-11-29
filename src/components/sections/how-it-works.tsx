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
    <section id="how-it-works" className="bg-ink-card/30 border-y border-ink-border/50">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <div className="section-eyebrow mb-2">How it works</div>
          <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-8 leading-tight">
            Three steps, no guesswork
          </h2>
        </FadeInOnScroll>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <FadeInOnScroll key={step.step} delay={0.2}>
              <Card className="p-6 text-center">
                <div className="mx-auto mb-4 w-10 h-10 rounded-full border border-crimson flex items-center justify-center">
                  <span className="text-crimson font-serif font-bold text-xl">
                    {step.step}
                  </span>
                </div>
                <h3 className="font-serif font-semibold mb-2">{step.title}</h3>
                <p className="text-ink-muted text-sm leading-relaxed">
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
