"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label?: string | React.ReactNode;
  error?: string;
  required?: boolean;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

export function Checkbox({
  className,
  label,
  error,
  id,
  required = false,
  checked = false,
  onChange,
  ...props
}: CheckboxProps) {
  const checkboxId = id || React.useId();
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e.target.checked);
  };
  return (
    <div className="flex items-start gap-2" style={{ display: "contents" }}>
      <input
        id={checkboxId}
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        className={cn(
          "w-4 h-4 rounded border border-ink-border bg-ink-card text-crimson focus:ring-1 focus:ring-crimson disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        required={required}
        {...props}
      />
      {label && (
        <label
          htmlFor={checkboxId}
          className="text-sm text-foreground cursor-pointer select-none"
        >
          {label}
          {required && (
            <span className="text-crimson ml-0.5" aria-label="required">
              *
            </span>
          )}
        </label>
      )}
      {error && (
        <p className="text-xs text-crimson" style={{ display: "contents" }}>
          {error}
        </p>
      )}
    </div>
  );
}
