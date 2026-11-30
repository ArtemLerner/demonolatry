"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { Sigil } from "@/components/layout/signature";
import { CandleFlame } from "@/components/layout/signature";
import { CandlelightGlow } from "@/components/layout/atmosphere";
import { DustMotes } from "@/components/layout/atmosphere";
import { FilmGrain } from "@/components/layout/atmosphere";
import { HERO } from "@/content/sections/hero";

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-[667px] flex flex-col justify-center items-center overflow-hidden"
      aria-label="Hero"
    >
      {/* Atmosphere layers — GPU only, disabled on reduced-motion / low-end */}
      <FilmGrain />
      <DustMotes count={10} />
      <CandlelightGlow intensity="soft" className="top-1/4 left-1/10 -translate-x-1/2 -translate-y-1/2 w-[70vh] h-[70vh]" />

      {/* Faint giant sigil behind hero */}
      <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
        <Sigil size="xl" animate strokeColor="var(--gold)" className="opacity-10" />
      </div>

      <div className="container relative z-10 w-full px-4">
        <FadeInOnScroll delay={0.1}>
          <div className="grid gap-8 md:grid-cols-2 items-center">
            <div className="text-center md:text-left">
              <span className="section-eyebrow block mb-3">{HERO.eyebrow}</span>
              <h1 className="font-serif font-semibold text-ink mb-6 leading-none">
                Old paths.{" "}
                <em className="text-gold font-normal">Quiet</em> power. Honest
                guidance.
              </h1>
              <p className="text-lead text-muted mb-10 max-w-2xl leading-relaxed">
                {HERO.sub}
              </p>
              <div className="cta-wrap flex flex-col sm:flex-row gap-4 justify-center md:justify-start items-center">
                <Button
                  variant="primary"
                  size="large"
                  asChild
                  className="px-10 py-3.5 text-base"
                >
                  <Link href="/booking" className="text-white no-underline">
                    {HERO.cta}
                  </Link>
                </Button>
              </div>
              <div className="mt-12 flex items-center justify-center md:justify-start gap-2 text-xs text-muted uppercase tracking-widest">
                <CandleFlame className="w-3 h-3" />
                <span>{HERO.responseLine}</span>
              </div>
              <div className="mt-8 flex justify-center md:justify-start">
                <Link href="#about" className="text-xs font-medium uppercase tracking-widest text-gold no-underline hover:underline hover:decoration-gold transition-all">
                  {HERO.loreLink}
                </Link>
              </div>
            </div>

            <div className="hidden md:block relative h-[550px] md:h-[700px]">
              <Image
                src="/-2.jpg"
                alt="Occult ritual workspace with candles and sigils"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="rounded border border-hairline/50 object-cover opacity-85 shadow-glow"
                style={{ objectPosition: "center" }}
              />
              <div className="absolute -inset-1 bg-gradient-to-br from-crimson/20 via-transparent to-gold/20 rounded" />
            </div>
          </div>
        </FadeInOnScroll>
      </div>
    </section>
  );
}
