"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SigilProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  animate?: boolean;
  strokeColor?: string;
}

/**
 * Original abstract sigil SVG: circle, thin intersecting lines, diamond nodes, 1px gold.
 * Draws itself via stroke-dashoffset (CSS @keyframes draw-sigil), then rotates via
 * animate-spin-slow utility (120s loop defined in globals.css).
 */
export function Sigil({
  className,
  size = "md",
  animate = true,
  strokeColor = "var(--gold)",
}: SigilProps) {
  const sizes = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-20 h-20",
    xl: "w-32 h-32",
  };

  const path =
    "M 50 2 A 48 48 0 1 1 50 50 A 48 48 0 1 1 50 2 " +
    "M 14 50 L 86 50 " +
    "M 50 14 L 50 86 " +
    "M 22 22 L 78 78 " +
    "M 78 22 L 22 78";

  const diamondNodes = [
    { cx: 50, cy: 14 },
    { cx: 86, cy: 50 },
    { cx: 50, cy: 86 },
    { cx: 14, cy: 50 },
    { cx: 22, cy: 22 },
    { cx: 78, cy: 78 },
    { cx: 78, cy: 22 },
    { cx: 22, cy: 78 },
  ];

  return (
    <svg
      className={cn(
        "sigil flex items-center justify-center",
        sizes[size],
        animate ? "animate-draw-sigil animate-spin-slow" : "",
        className
      )}
      viewBox="0 0 100 100"
      aria-hidden="true"
      style={{ stroke: strokeColor }}
    >
      <defs>
        {animate && (
          <mask id="sigil-mask">
            <rect width="100" height="100" fill="white" />
            <path
              d={path}
              fill="none"
              stroke="black"
              strokeWidth="1"
              strokeLinecap="round"
              style={{
                strokeDasharray: "500",
                strokeDashoffset: "500",
              }}
            />
            {diamondNodes.map((node, i) => (
              <rect
                key={i}
                x={node.cx - 2}
                y={node.cy - 2}
                width="4"
                height="4"
                fill="white"
                style={{
                  opacity: 0,
                  animation: `reveal-node 0.3s ease-out ${1.5 + i * 0.1}s forwards`,
                }}
              />
            ))}
          </mask>
        )}
      </defs>

      <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="1" opacity={0.5} />

      <g stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity={0.6}>
        <line x1="14" y1="50" x2="86" y2="50" />
        <line x1="50" y1="14" x2="50" y2="86" />
        <line x1="22" y1="22" x2="78" y2="78" />
        <line x1="78" y1="22" x2="22" y2="78" />
      </g>

      {diamondNodes.map((node, i) => (
        <rect
          key={i}
          x={node.cx - 1.5}
          y={node.cy - 1.5}
          width="3"
          height="3"
          fill="currentColor"
          opacity={0.8}
        />
      ))}
    </svg>
  );
}

Sigil.displayName = "Sigil";

interface CandleFlameProps {
  className?: string;
}

export function CandleFlame({ className }: CandleFlameProps) {
  return (
    <svg
      className={cn("candle-flame", className)}
      viewBox="0 0 20 20"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="flame-gradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.9" />
          <stop offset="60%" stopColor="var(--crimson)" stopOpacity="0.6" />
          <stop offset="100%" stopColor="var(--crimson)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M 10 2 Q 7 2 7 8 Q 7 14 10 14 Q 13 14 13 8 Q 13 2 10 2 Z"
        fill="url(#flame-gradient)"
      >
        <animate
          attributeName="d"
          dur="3s"
          repeatCount="indefinite"
          values="
            M 10 2 Q 7 2 7 8 Q 7 14 10 14 Q 13 14 13 8 Q 13 2 10 2;
            M 10 1 Q 6 1 6 7 Q 6 13 10 13 Q 14 13 14 7 Q 14 1 10 1;
            M 10 2 Q 7 2 7 8 Q 7 14 10 14 Q 13 14 13 8 Q 13 2 10 2
          "
        />
      </path>
    </svg>
  );
}

CandleFlame.displayName = "CandleFlame";

interface SectionLabelProps {
  roman: string;
  className?: string;
}

export function SectionLabel({ roman, className }: SectionLabelProps) {
  return (
    <span className={cn("section-roman block mb-2", className)}>
      {roman}
    </span>
  );
}

SectionLabel.displayName = "SectionLabel";

interface DiamondDividerProps {
  className?: string;
}

export function DiamondDivider({ className }: DiamondDividerProps) {
  return <div className={cn("diamond-divider", className)} aria-hidden="true" />;
}

DiamondDivider.displayName = "DiamondDivider";

interface HairlineFrameProps {
  children: React.ReactNode;
  className?: string;
  expandable?: boolean;
}

export function HairlineFrame({
  children,
  className,
  expandable = true,
}: HairlineFrameProps) {
  return (
    <div
      className={cn("hairline-frame inline-block", expandable && "group", className)}
    >
      {children}
    </div>
  );
}

HairlineFrame.displayName = "HairlineFrame";

interface DropCapProps {
  children: React.ReactNode;
  className?: string;
}

export function DropCap({ children, className }: DropCapProps) {
  return (
    <span className={cn("drop-cap italic text-gold font-serif font-bold", className)}>
      {children}
    </span>
  );
}

DropCap.displayName = "DropCap";
