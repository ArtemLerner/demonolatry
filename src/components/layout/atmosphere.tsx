"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface FilmGrainProps {
  className?: string;
  opacity?: string;
}

/**
 * Film grain overlay: SVG noise, subtle (.05 opacity), GPU-friendly.
 * Disabled on prefers-reduced-motion via CSS.
 */
export function FilmGrain({ className, opacity = "0.05" }: FilmGrainProps) {
  return (
    <div
      className={cn("fixed inset-0 -z-50 pointer-events-none opacity-fixed", className)}
      style={{ opacity }}
      aria-hidden="true"
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <filter id="grain">
            <feTurbulence
              type="luminanceNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.05 0"
            />
          </filter>
        </defs>
        <rect width="100" height="100" filter="url(#grain)" />
      </svg>
    </div>
  );
}

FilmGrain.displayName = "FilmGrain";

interface DustMoteProps {
  className?: string;
  count?: number;
}

/**
 * Gold dust motes: CSS-only, max 12 slow-moving particles.
 * Disabled on low-end devices and prefers-reduced-motion.
 */
export function DustMotes({ className, count = 8 }: DustMoteProps) {
  const motes = [];
  for (let i = 0; i < count; i++) {
    const delay = i * 1.5;
    const duration = 12 + i * 3;
    const x = 10 + (i * 37) % 80;
    const y = 10 + (i * 53) % 80;
    const size = 1 + (i % 3);
    motes.push(
      <div
        key={i}
        className="absolute pointer-events-none rounded-full bg-gold opacity-30 blur-[1px]"
        style={{
          left: `${x}%`,
          top: `${y}%`,
          width: `${size}px`,
          height: `${size}px`,
          animation: `mote-${i} ${duration}s ease-in-out infinite`,
          animationDelay: `${delay}s`,
        }}
      />
    );
  }

  return (
    <div
      className={cn("fixed inset-0 -z-50 pointer-events-none overflow-hidden", className)}
      aria-hidden="true"
      style={motionsDisabledStyle()}
    >
      {motes}
      <style>
        {`
          ${motes
            .map(
              (_, i) => `
            @keyframes mote-${i} {
              0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.3; }
              50% { transform: translate(${20 - i * 4}px, ${-15 + i * 3}px) scale(1.3); opacity: 0.7; }
            }
          `
            )
            .join("")}
        `}
      </style>
    </div>
  );
}

DustMotes.displayName = "DustMotes";

function motionsDisabledStyle() {
  if (typeof window === "undefined") return {};
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lowEnd =
    navigator.hardwareConcurrency != null &&
    navigator.hardwareConcurrency < 4;
  const lowMem =
    (navigator as any).deviceMemory != null &&
    (navigator as any).deviceMemory < 4;
  if (media.matches || lowEnd || lowMem) {
    return { display: "none" };
  }
  return {};
}

interface CandlelightGlowProps {
  className?: string;
  intensity?: "soft" | "strong";
}

/**
 * Breathing candlelight radial glow behind hero.
 */
export function CandlelightGlow({
  className,
  intensity = "soft",
}: CandlelightGlowProps) {
  const opacity = intensity === "strong" ? "0.35" : "0.15";
  return (
    <div
      className={cn(
        "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-[80vh] h-[80vh] rounded-full pointer-events-none",
        className
      )}
      style={{
        background: `radial-gradient(circle at 50% 40%, oklch(from var(--crimson) l c h / ${opacity}), transparent 60%)`,
        animation: "candle-breathe 6s ease-in-out infinite",
      }}
      aria-hidden="true"
    >
      <style>
        {`
          @keyframes candle-breathe {
            0%, 100% { opacity: 0.6; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.05); }
          }
        `}
      </style>
    </div>
  );
}

CandlelightGlow.displayName = "CandlelightGlow";

interface VignetteProps {
  className?: string;
}

/**
 * Soft vignette overlay around the edges of the viewport.
 */
export function Vignette({ className }: VignetteProps) {
  return (
    <div
      className={cn(
        "fixed inset-0 -z-40 pointer-events-none",
        className
      )}
      style={{
        background: `radial-gradient(circle at center, transparent 40%, oklch(from var(--bg) l c h / 0.8) 100%)`,
      }}
      aria-hidden="true"
    />
  );
}

Vignette.displayName = "Vignette";
