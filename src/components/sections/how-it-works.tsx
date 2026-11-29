"use client";

import * as React from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import { SectionLabel } from "@/components/layout/signature";
import { DiamondDivider } from "@/components/layout/signature";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { cn } from "@/lib/utils";
import { PATH } from "@/content/sections/path";

export default function HowItWorks() {
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const scrollY = useScroll({
    target: sectionRef,
    offset: ["start 100%", "end 0%"],
  });
  const lineHeight = useTransform(scrollY.scrollYProgress, [0, 1], [0, "100%"]);

  return (
    <section id="how-it-works" className="relative section" ref={sectionRef}>
      <div className="container relative">
        <FadeInOnScroll delay={0.1}>
          <SectionLabel roman={PATH.roman} />
          <h2 className="font-serif font-semibold text-ink leading-none mb-2">
            {PATH.head}
          </h2>
          <DiamondDivider className="w-8 h-8 mb-4" />
        </FadeInOnScroll>

        {/* Scroll-linked gold line (desktop only) */}
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[1px] -ml-[0.5px]">
          <motion.div
            className="absolute inset-0 bg-gold/40"
            style={{ height: lineHeight, transformOrigin: "bottom" }}
          />
        </div>

        <div className="grid gap-8 md:grid-cols-3 items-start">
          {PATH.steps.map((step, i) => (
            <FadeInOnScroll key={step.num} delay={0.2 + i * 0.1}>
              <div className="flex flex-col gap-4 text-center">
                <div className="mx-auto w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center relative z-10">
                  <span className="text-gold font-serif font-bold text-xl">
                    {step.num}
                  </span>
                </div>
                <h3 className="font-serif font-semibold text-ink mb-3">
                  {step.title}
                </h3>
                <p className="text-lead text-muted leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </FadeInOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
