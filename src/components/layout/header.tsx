"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/content/site";
import { CandleFlame } from "@/components/layout/signature";
import { cn } from "@/lib/utils";

export default function Header() {
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={React.useMemo(
        () =>
          "fixed top-0 left-0 right-0 z-50 border-b border-hairline/50 bg-ink-bg/80 backdrop-blur-md transition-colors duration-300" +
          (scrolled ? " shadow-glow" : ""),
        [scrolled]
      )}
    >
      <div className="container flex items-center justify-between h-16 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-serif font-semibold text-xl text-ink tracking-tight no-underline"
          aria-label="Home"
        >
          <span className="text-gold tracking-[0.26em] uppercase text-xs">[BRAND]</span>
          <CandleFlame className="w-4 h-4" />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-xs font-medium uppercase tracking-widest text-muted">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={cn(
                "no-underline hover:text-gold transition-colors",
                pathname === link.href ? "text-gold" : ""
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/booking"
          className="hidden md:block text-xs font-semibold uppercase tracking-widest text-gold no-underline hover:underline hover:decoration-gold transition-all"
        >
          Book a session
        </Link>
      </div>

      {/* Blurred bar appears after 40px scroll */}
      {scrolled && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold/40 to-transparent pointer-events-none" />
      )}
    </header>
  );
}

Header.displayName = "Header";
