"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "gold" | "outline";
  size?: "sm" | "default" | "large";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "default", asChild = false, children, ...props }, ref) => {
    const variants = {
      primary: "btn-primary",
      ghost: "btn-ghost",
      gold: "btn-gold",
      outline: "btn-ghost",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-xs",
      default: "px-4 py-2 text-sm",
      large: "px-8 py-3 text-base",
    };

    const base =
      "btn min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--bg))] disabled:pointer-events-none disabled:opacity-50";

    if (asChild) {
      return (
        <span
          className={cn(base, variants[variant], sizes[size], className)}
          {...props}
        >
          {children}
        </span>
      );
    }

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        type="button"
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
