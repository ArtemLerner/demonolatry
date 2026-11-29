"use client";

import Link from "next/link";
import { SERVICES } from "@/config/services";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { SigilOrnament } from "@/components/layout/ornament";
import { formatPrice } from "@/lib/utils-price";

export default function Services() {
  return (
    <section id="services" className="relative section">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <div className="section-eyebrow mb-2">Services</div>
          <h2 className="text-5xl md:text-6xl font-serif font-semibold mb-2 leading-tight">
            Book a working
          </h2>
          <hr className="gold-divider mb-4" />
          <p className="section-desc">
            Three offerings, priced transparently. Select one below to begin
            booking.
          </p>
        </FadeInOnScroll>

        <div className="grid gap-6 md:grid-cols-3">
          {SERVICES.map((service) => (
            <FadeInOnScroll key={service.key} delay={0.2 + SERVICES.indexOf(service) * 0.1}>
              <Card
                className="p-8 flex flex-col card-interactive hover:border-gold/30"
              >
                <div className="mb-6 flex items-center gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                  <SigilOrnament size="sm" />
                  <span className="text-[10px] font-mono text-foreground-dim uppercase tracking-widest">
                    {service.key}
                  </span>
                </div>
                <h3 className="text-2xl font-serif font-semibold text-foreground mb-3 leading-tight">
                  {service.name}
                </h3>
                <p className="text-foreground-muted text-sm leading-relaxed mb-6 flex-grow">
                  {service.description}
                </p>
                <div className="mt-auto pt-6 border-t border-ink-border/40">
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-3xl font-serif font-bold text-foreground">
                      ${formatPrice(service.price)}
                    </span>
                    <span className="text-xs text-foreground-dim uppercase tracking-widest">
                      • {service.durationMin} min
                    </span>
                  </div>
                  <Link href={`/booking?service=${service.key}`} passHref legacyBehavior>
                    <Button variant="primary" className="w-full py-3 text-sm font-medium">
                      Book this service
                    </Button>
                  </Link>
                </div>
              </Card>
            </FadeInOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
