"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "outline";
  size?: "sm" | "default" | "large";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "default", asChild = false, ...props }, ref) => {
    const variants = {
      primary: "bg-crimson text-white hover:bg-crimson/90 active:bg-crimson/80",
      ghost: "bg-transparent text-foreground hover:bg-ink-card",
      outline:
        "border border-ink-border text-foreground hover:bg-ink-card",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-xs",
      default: "px-4 py-2 text-sm",
      large: "px-8 py-3 text-base",
    };

    const base =
      "inline-flex items-center justify-center gap-2 rounded-md font-medium min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-crimson focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--background))] disabled:pointer-events-none disabled:opacity-50";

    if (asChild) {
      return (
        <span
          className={cn(base, variants[variant], sizes[size], className)}
          {...props}
        />
      );
    }

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        type="button"
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

export { Button };
