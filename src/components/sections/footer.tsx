"use client";

import * as React from "react";
import Link from "next/link";
import { SITE, SOCIAL_LINKS, LEGAL_LINKS, DISCLAIMER } from "@/content/site";
import { Sigil } from "@/components/layout/signature";
import { CandleFlame } from "@/components/layout/signature";
import { cn } from "@/lib/utils";

export default function Footer() {
  const [year, setYear] = React.useState<number | null>(null);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t border-hairline bg-surface pt-12 pb-8">
      <div className="container">
        <div className="grid gap-10 md:grid-cols-4 mb-10">
          <div className="col-span-4 md:col-span-1">
            <div className="flex items-center gap-2 font-serif font-semibold text-xl text-ink tracking-tight mb-3">
              <span className="text-gold tracking-[0.26em] uppercase text-xs">[BRAND]</span>
              <CandleFlame className="w-4 h-4" />
            </div>
            <p className="text-xs text-muted">
              {SITE.tagline}
            </p>
          </div>
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-muted mb-4">
              Services
            </h4>
            <ul className="space-y-3 text-sm text-ink-muted">
              <li>
                <Link href="#services" className="no-underline hover:text-gold hover:decoration-gold transition-all">
                  Consultation
                </Link>
              </li>
              <li>
                <Link href="#services" className="no-underline hover:text-gold hover:decoration-gold transition-all">
                  Deep Reading / Ritual
                </Link>
              </li>
              <li>
                <Link href="#services" className="no-underline hover:text-gold hover:decoration-gold transition-all">
                  Ongoing Guidance
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-muted mb-4">
              Legal
            </h4>
            <ul className="space-y-3 text-sm text-ink-muted">
              {LEGAL_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="no-underline hover:text-gold hover:decoration-gold transition-all"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-muted mb-4">
              Follow
            </h4>
            <div className="flex gap-4">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "w-10 h-10 rounded border border-hairline flex items-center justify-center text-sm text-ink-muted hover:text-gold hover:border-gold hover:decoration-gold transition-all",
                    s.label === "Instagram" ? "text-[11px]" : "text-sm"
                  )}
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <hr className="border-hairline/50 mb-8" />

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sigil size="sm" className="opacity-30" />
            <span className="text-[10px] text-muted uppercase tracking-widest">
              Sigil of the practice
            </span>
          </div>
          <p className="text-[11px] text-muted leading-relaxed max-w-2xl">
            {DISCLAIMER}
            <br />
            {year != null ? (
              <>
                © {year} {SITE.name}. All rights reserved.
              </>
            ) : (
              <>
                © {SITE.name}. All rights reserved.
              </>
            )}
          </p>
          <div className="flex items-center gap-2 text-[10px] text-muted uppercase tracking-widest">
            <CandleFlame className="w-3 h-3" />
            <span>Flame</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
