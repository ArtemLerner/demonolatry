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
          className="text-sm font-medium text-ink mb-0.5 block"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          "w-full rounded border border-hairline bg-surface text-ink px-3 py-2.5 text-sm placeholder-[oklch(0.620_0.015_45_/0.6)] focus:outline-none focus:ring-1 focus:ring-crimson disabled:cursor-not-allowed disabled:opacity-50",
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
