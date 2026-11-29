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
    <footer className="border-t border-ink-border/50 bg-ink-bg/50 pt-10 pb-6">
      <div className="container">
        <div className="grid gap-6 md:grid-cols-4 mb-8">
          <div className="col-span-4 md:col-span-1">
            <span className="font-serif font-semibold text-lg tracking-tight">
              [BRAND NAME]
            </span>
            <p className="text-xs text-ink-muted mt-2">
              Occult practitioner. Demonolatry &amp; ritual work.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">
              Services
            </h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="#services" className="hover:text-gold">
                  Consultation
                </Link>
              </li>
              <li>
                <Link href="#services" className="hover:text-gold">
                  Deep Reading / Ritual
                </Link>
              </li>
              <li>
                <Link href="#services" className="hover:text-gold">
                  Ongoing Guidance
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">
              Legal
            </h4>
            <ul className="space-y-2 text-sm text-ink-muted">
              {LEGAL_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="hover:text-gold">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">
              Follow
            </h4>
            <div className="flex gap-3">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded border border-ink-border flex items-center justify-center text-sm text-ink-muted hover:text-gold hover:border-gold/50 transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-ink-border/50 pt-6">
          <p className="text-[11px] text-ink-muted/70 leading-relaxed max-w-2xl">
            Services are for spiritual and entertainment purposes only. No
            guaranteed outcomes. Not medical, legal, or financial advice.{" "}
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
      </div>
    </footer>
  );
}
