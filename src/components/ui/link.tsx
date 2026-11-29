"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {}

export function Link({ className, ...props }: LinkProps) {
  return (
    <a
      className={cn(
        "text-gold underline underline-offset-4 decoration-gold/40 hover:decoration-gold transition-colors",
        className
      )}
      {...props}
    />
  );
}
