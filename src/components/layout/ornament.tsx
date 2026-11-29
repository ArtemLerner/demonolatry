"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SigilOrnamentProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Pure CSS sigil-style ornamental flourish. No images, no likeness.
 */
export function SigilOrnament({
  className,
  size = "md",
}: SigilOrnamentProps) {
  const sizes = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-20 h-20",
  };

  return (
    <div
      className={cn(
        "relative sigil flex items-center justify-center",
        sizes[size],
        className
      )}
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-full border border-ink-border/50 animate-[spin_10s_linear_infinite]" />
      <div className="absolute inset-1 rounded-full border-t-crimson/30 border-b-crimson/30 animate-[spin_6s_linear_infinite_reverse]" />
      <div className="absolute inset-2 rounded-full border-l-gold/20 border-r-gold/20 animate-[spin_4s_linear_infinite]" />
    </div>
  );
}

interface CandleFlickerProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Wraps a CTA in a slow candle-flicker glow. Respects prefers-reduced-motion
 * via globals.css (animation duration reduced to 0.01ms).
 */
export function CandleFlicker({ children, className }: CandleFlickerProps) {
  return (
    <div className={cn("candle-glow inline-block", className)}>{children}</div>
  );
}
