"use client";

import * as React from "react";
import Link from "next/link";
import { SITE, SOCIAL_LINKS, LEGAL_LINKS, DISCLAIMER } from "@/content/site";

export default function Footer() {
  const [year, setYear] = React.useState<number | null>(null);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top grid gap-6 md:grid-cols-4 mb-14">
          <div className="col-span-4 md:col-span-1">
            <a
              href="/"
              className="footer-brand block mb-3 no-underline"
              aria-label="Home"
            >
              <span className="footer-brand-mark">Maragel</span>
            </a>
            <p className="footer-tagline">{SITE.tagline}</p>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted">
              <span className="w-1 h-1 rounded-full bg-crimson" />
              <a
                href={`https://wa.me/380674350404`}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline hover:text-gold transition-colors"
              >
                WhatsApp: {SITE.whatsapp}
              </a>
            </div>
          </div>
          <div>
            <h4 className="footer-heading">Services</h4>
            <ul className="footer-links space-y-4">
              <li>
                <Link href="#services" className="footer-link">
                  Consultation (Free)
                </Link>
              </li>
              <li>
                <Link href="#services" className="footer-link">
                  Diagnostics ($30)
                </Link>
              </li>
              <li>
                <Link href="#services" className="footer-link">
                  Rituals & Cleansing (from $150)
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="footer-heading">Legal</h4>
            <ul className="footer-links space-y-4">
              {LEGAL_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="footer-link">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="footer-heading">Follow</h4>
            <div className="footer-social flex gap-3">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-link"
                  aria-label={s.label}
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <hr className="footer-divider" />

        <div className="footer-bottom flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="footer-copy">
            {DISCLAIMER}
            <br />
            {year != null ? `© ${year} ${SITE.name}` : `© ${SITE.name}`}. All
            rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
