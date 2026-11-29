"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ className, label, error, id, ...props }: InputProps) {
  const inputId = id || React.useId();
  return (
    <div className="space-y-1" style={{ display: "contents" }}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-foreground mb-0.5 block"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          "w-full rounded-md border border-ink-border bg-ink-card text-foreground px-3 py-2 text-sm placeholder-ink-muted focus:outline-none focus:ring-1 focus:ring-crimson disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-crimson",
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-xs text-crimson" style={{ display: "contents" }}>
          {error}
        </p>
      )}
    </div>
  );
}
