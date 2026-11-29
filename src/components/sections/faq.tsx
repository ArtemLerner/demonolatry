"use client";

import { FadeInOnScroll } from "@/components/layout/fade-in";
import {
  Accordion,
  AccordionItem,
  AccordionContent,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "Are the services real spiritual work?",
    a:
      "Yes. I am a practising occultist working in demonolatry and ritual guidance. Sessions are conducted privately and with intention.",
  },
  {
    q: "Do you guarantee results?",
    a:
      "No outcomes are guaranteed. This work is offered for spiritual and entertainment purposes only.",
  },
  {
    q: "Is this medical, legal, or financial advice?",
    a:
      "No. These services are not a substitute for professional medical, legal, or financial counsel.",
  },
  {
    q: "How do I pay?",
    a:
      "Payment is handled through your chosen method — crypto via NOWPayments, or bank / Payoneer transfer. No card details are stored on this site.",
  },
  {
    q: "Can I cancel or reschedule?",
    a:
      "Yes. Contact us at least 24 hours before your session and we will reschedule or refund per the terms.",
  },
  {
    q: "How fast do you respond?",
    a: "Within 24 hours, usually sooner.",
  },
];

export default function FAQ() {
  return (
    <section id="faq">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <div className="section-eyebrow mb-2">FAQ</div>
          <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-8 leading-tight">
            Frequently asked
          </h2>
        </FadeInOnScroll>

        <Accordion className="max-w-2xl mx-auto">
          {FAQS.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger value={`faq-${i}`}>
                {faq.q}
              </AccordionTrigger>
              <AccordionContent value={`faq-${i}`}>
                <p className="text-ink-muted leading-relaxed">{faq.a}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
