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
    <div className="sticky-cta visible">
      <Link
        href="/booking"
        className="flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-crimson hover:bg-crimson/90 rounded min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-crimson focus-visible:ring-offset-2"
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
 * Base styles in globals.css (.cursor-glow); position set dynamically.
 */
export function CursorGlow() {
  const [isActive, setIsActive] = React.useState(false);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    if ("ontouchstart" in window) return;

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
      className="cursor-glow"
      style={{
        left: pos.x - 20,
        top: pos.y - 20,
        transform: `translate(${pos.x - 20}px, ${pos.y - 20}px)`,
      }}
      aria-hidden="true"
    />
  );
}

CursorGlow.displayName = "CursorGlow";

/**
 * Ambient sound toggle: OFF by default, remembered in localStorage.
 * Base styles in globals.css (.sound-toggle).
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
      className={cn("sound-toggle", enabled ? "text-gold border-gold" : "")}
      aria-label={enabled ? "Disable ambient sound" : "Enable ambient sound"}
      aria-pressed={enabled}
      title={enabled ? "Sound: ON" : "Sound: OFF"}
    >
      {enabled ? "🔊" : "🔇"}
    </button>
  );
}

SoundToggle.displayName = "SoundToggle";
