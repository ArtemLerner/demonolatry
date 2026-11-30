"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS, SITE } from "@/content/site";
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
      className={cn("site-header fixed top-0 left-0 right-0 z-50", scrolled && "scrolled")}
    >
      <div className="container">
        <Link
          href="/"
          className="flex items-center gap-2 no-underline"
          aria-label="Home"
        >
          <span className="block text-gold tracking-[0.14em] uppercase text-[11px] font-medium">
            Maragel
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={cn("no-underline", pathname === link.href ? "text-gold" : "")}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <a
            href={`https://wa.me/380674350404`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:block block no-underline"
          >
            WhatsApp
          </a>
          <Link href="/booking" className="hidden md:block block">
            Book a session
          </Link>
        </div>
      </div>
    </header>
  );
}

Header.displayName = "Header";
