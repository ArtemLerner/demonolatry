"use client";

import { SectionLabel } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import {
  Accordion,
  AccordionItem,
  AccordionContent,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { QUESTIONS } from "@/content/sections/questions";

export default function FAQ() {
  return (
    <section id="faq" className="relative section">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <SectionLabel roman={QUESTIONS.roman} />
          <h2 className="font-serif font-semibold text-ink leading-none mb-2">
            {QUESTIONS.head}
          </h2>
          <DiamondDivider className="w-8 h-8 mb-4" />
        </FadeInOnScroll>

        <FadeInOnScroll delay={0.2}>
          <Accordion className="max-w-2xl mx-auto">
            {QUESTIONS.items.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger
                  value={`faq-${i}`}
                  className="font-serif font-semibold text-ink flex items-center justify-between py-4"
                >
                  <span>{faq.q}</span>
                  <span className="text-crimson">+</span>
                </AccordionTrigger>
                <AccordionContent
                  value={`faq-${i}`}
                  className="text-lead text-muted leading-relaxed"
                >
                  <p>{faq.a}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </FadeInOnScroll>
      </div>
    </section>
  );
}
