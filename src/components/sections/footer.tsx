"use client";

import * as React from "react";
import Link from "next/link";
import { SOCIAL_LINKS } from "@/config/site";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/admin/login", label: "Admin" },
] as const;

export default function Footer() {
  const [year, setYear] = React.useState<number | null>(null);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t border-ink-border/40 bg-surface pt-12 pb-8">
      <div className="container">
        <div className="grid gap-10 md:grid-cols-4 mb-10">
          <div className="col-span-4 md:col-span-1">
            <span className="font-serif font-semibold text-lg tracking-tight">
              [BRAND NAME]
            </span>
            <p className="text-xs text-foreground-dim mt-3">
              Occult practitioner. Demonolatry &amp; ritual work.
            </p>
          </div>
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-foreground-dim mb-4">
              Services
            </h4>
            <ul className="space-y-3 text-sm text-foreground-muted">
              <li>
                <Link href="#services" className="hover:text-gold transition-colors">
                  Consultation
                </Link>
              </li>
              <li>
                <Link href="#services" className="hover:text-gold transition-colors">
                  Deep Reading / Ritual
                </Link>
              </li>
              <li>
                <Link href="#services" className="hover:text-gold transition-colors">
                  Ongoing Guidance
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-foreground-dim mb-4">
              Legal
            </h4>
            <ul className="space-y-3 text-sm text-foreground-muted">
              {LEGAL_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="hover:text-gold transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-widest text-foreground-dim mb-4">
              Follow
            </h4>
            <div className="flex gap-4">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded border border-ink-border flex items-center justify-center text-sm text-foreground-muted hover:text-gold hover:border-gold/50 transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <hr className="border-ink-border/30 mb-8" />

        <p className="text-[11px] text-foreground-dim leading-relaxed max-w-2xl">
          Services are for spiritual and entertainment purposes only. No
          guaranteed outcomes. Not medical, legal, or financial advice.
          <br />
          {year != null ? (
            <>
              © {year} [BRAND NAME]. All rights reserved.
            </>
          ) : (
            <>
              © [BRAND NAME]. All rights reserved.
            </>
          )}
        </p>
      </div>
    </footer>
  );
}
