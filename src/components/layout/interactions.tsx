"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Sticky mobile CTA bar: appears after the hero, hides near the booking form.
 * Only shown on mobile (below md breakpoint).
 */
export function StickyMobileCTA({ bookingFormRef }: { bookingFormRef?: React.RefObject<HTMLDivElement> }) {
  const [visible, setVisible] = React.useState(false);
  const [nearBooking, setNearBooking] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const onScroll = () => {
      const scrolledPastHero = window.scrollY > 500;
      setVisible(scrolledPastHero);

      // Hide when near the booking form
      if (bookingFormRef?.current) {
        const rect = bookingFormRef.current.getBoundingClientRect();
        setNearBooking(rect.top < window.innerHeight && rect.top > 0);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [bookingFormRef]);

  if (!visible || nearBooking) return null;

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 flex items-center justify-center px-4 pb-4",
        "bg-ink-bg/90 backdrop-blur-md border-t border-hairline",
        "opacity-100 transition-opacity duration-300"
      )}
    >
      <Link
        href="/booking"
        className={cn(
          "flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-crimson hover:bg-crimson/90",
          "rounded min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-crimson focus-visible:ring-offset-2"
        )}
      >
        Book a Session
        <svg
          className="w-3 h-3 ml-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M13 7l5 5m0 0l-5 5m5-5L6 15"
          />
        </svg>
      </Link>
    </div>
  );
}

StickyMobileCTA.displayName = "StickyMobileCTA";

/**
 * Custom cursor glow: desktop only, never on touch devices.
 * A ring that expands over interactive elements.
 */
export function CursorGlow() {
  const [isActive, setIsActive] = React.useState(false);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    if ("ontouchstart" in window) return; // never on touch devices

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
    };

    const onEnter = () => setIsActive(true);
    const onLeave = () => setIsActive(false);

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseenter", onEnter, true);
    document.addEventListener("mouseleave", onLeave, true);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseenter", onEnter, true);
      document.removeEventListener("mouseleave", onLeave, true);
    };
  }, []);

  if (!isActive) return null;

  return (
    <div
      className="fixed pointer-events-none z-[9999] transition-transform duration-100"
      style={{
        left: pos.x - 20,
        top: pos.y - 20,
        width: 40,
        height: 40,
        border: "1px solid oklch(0.660 0.095 55 / 0.4)",
        borderRadius: "50%",
        transform: `translate(${pos.x - 20}px, ${pos.y - 20}px)`,
      }}
      aria-hidden="true"
    />
  );
}

CursorGlow.displayName = "CursorGlow";

/**
 * Ambient sound toggle: OFF by default, remembered in localStorage.
 * Subtle fire crackle loop, never autoplay.
 */
export function SoundToggle() {
  const [enabled, setEnabled] = React.useState(false);
  const [audio, setAudio] = React.useState<HTMLAudioElement | null>(null);

  React.useEffect(() => {
    const stored = localStorage.getItem("domonolator:sound");
    setEnabled(stored === "1");
  }, []);

  React.useEffect(() => {
    if (enabled && !audio) {
      const audioEl = new Audio("/sounds/crackle.mp3");
      audioEl.loop = true;
      audioEl.volume = 0.3;
      setAudio(audioEl);
    }
    if (audio) {
      if (enabled) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    }
    return () => {
      if (audio) audio.pause();
    };
  }, [enabled, audio]);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem("domonolator:sound", next ? "1" : "0");
  };

  return (
    <button
      onClick={toggle}
      className={cn(
        "fixed bottom-4 right-4 z-50 w-10 h-10 rounded border border-hairline bg-surface flex items-center justify-center",
        "text-xs text-muted hover:text-gold hover:border-gold transition-all",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-crimson focus-visible:ring-offset-2"
      )}
      aria-label={enabled ? "Disable ambient sound" : "Enable ambient sound"}
      aria-pressed={enabled}
      title={enabled ? "Sound: ON" : "Sound: OFF"}
    >
      {enabled ? "🔊" : "🔇"}
    </button>
  );
}

SoundToggle.displayName = "SoundToggle";
