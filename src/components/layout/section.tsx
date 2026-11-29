"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  children: React.ReactNode;
  className?: string;
}

export function Section({ children, className }: SectionProps) {
  return (
    <section className={cn("section relative", className)}>{children}</section>
  );
}

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  desc?: string;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  desc,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("section-head", className)}>
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 className="section-title">{title}</h2>
      {desc && <p className="section-desc">{desc}</p>}
    </div>
  );
}

interface GridProps {
  children: React.ReactNode;
  className?: string;
}

export function Grid({ children, className }: GridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3",
        className
      )}
    >
      {children}
    </div>
  );
}
