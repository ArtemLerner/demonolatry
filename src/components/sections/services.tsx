"use client";

import Link from "next/link";
import { SERVICES } from "@/config/services";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { SigilOrnament } from "@/components/layout/ornament";
import { formatPrice } from "@/lib/utils-price";

export default function Services() {
  return (
    <section id="services">
      <div className="container">
        <FadeInOnScroll delay={0.1}>
          <div className="section-eyebrow mb-2">Services</div>
          <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-1 leading-tight">
            Book a working
          </h2>
          <p className="section-desc mb-8">
            Three offerings, priced transparently. Select one below to begin
            booking.
          </p>
        </FadeInOnScroll>

        <div className="grid gap-4 md:grid-cols-3">
          {SERVICES.map((service) => (
            <Card
              key={service.key}
              className="p-6 flex flex-col hover:border-crimson/40 transition-colors group"
            >
              <div className="mb-4 flex items-center gap-2 opacity-40 group-hover:opacity-100 transition-opacity">
                <SigilOrnament size="sm" />
                <span className="text-xs font-mono text-ink-muted">{service.key}</span>
              </div>
              <CardTitle className="mb-2">{service.name}</CardTitle>
              <p className="text-ink-muted text-sm mb-4 flex-grow">
                {service.description}
              </p>
              <CardContent className="mt-auto pt-4 border-t border-ink-border/50">
                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-2xl font-serif font-bold text-foreground">
                    ${formatPrice(service.price)}
                  </span>
                  <span className="text-sm text-ink-muted">
                    • {service.durationMin} min
                  </span>
                </div>
                <Link href={`/booking?service=${service.key}`} passHref legacyBehavior>
                  <Button variant="primary" className="w-full py-2.5 text-sm font-medium">
                    Book this service
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
