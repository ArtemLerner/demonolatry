"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ className, label, error, id, ...props }: TextareaProps) {
  const textareaId = id || React.useId();
  return (
    <div className="space-y-1" style={{ display: "contents" }}>
      {label && (
        <label
          htmlFor={textareaId}
          className="text-sm font-medium text-foreground mb-0.5 block"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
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
