"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface FilmGrainProps {
  className?: string;
}

export function FilmGrain({ className }: FilmGrainProps) {
  return (
    <div className={cn("film-grain", className)} aria-hidden="true">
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
    <div className={cn("dust-motes", className)} aria-hidden="true">
      {motes}
    </div>
  );
}

DustMotes.displayName = "DustMotes";

interface CandlelightGlowProps {
  className?: string;
  intensity?: "soft" | "strong";
}

export function CandlelightGlow({
  className,
  intensity = "soft",
}: CandlelightGlowProps) {
  const opacity = intensity === "strong" ? "0.35" : "0.15";
  return (
    <div
      className={cn("candlelight-glow", className)}
      aria-hidden="true"
    />
  );
}

CandlelightGlow.displayName = "CandlelightGlow";

interface VignetteProps {
  className?: string;
}

export function Vignette({ className }: VignetteProps) {
  return <div className={cn("vignette", className)} aria-hidden="true" />;
}

Vignette.displayName = "Vignette";
