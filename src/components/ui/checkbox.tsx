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
  hint?: string;
}

export function Checkbox({
  className,
  label,
  error,
  id,
  required = false,
  checked = false,
  onChange,
  hint,
  inputClassName,
  ...props
}: CheckboxProps & { inputClassName?: string }) {
  const generatedId = React.useId();
  const checkboxId = id || generatedId;
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e.target.checked);
  };
  return (
    <div className={cn("space-y-1", className)} style={{ display: "contents" }}>
      <div className="flex items-start gap-3">
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          onChange={handleChange}
          className={cn(
            "w-1.25 h-1.25 rounded border border-hairline bg-surface text-crimson focus:ring-1 focus:ring-crimson disabled:cursor-not-allowed disabled:opacity-50",
            inputClassName
          )}
          required={required}
          aria-invalid={error ? "true" : "false"}
          {...props}
        />
        <div>
          {label && (
            <label htmlFor={checkboxId} className="field-label cursor-pointer select-none">
              {label}
              {required && (
                <span className="text-crimson ml-0.5" aria-label="required">
                  *
                </span>
              )}
            </label>
          )}
          {hint && <p className="field-hint">{hint}</p>}
        </div>
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
