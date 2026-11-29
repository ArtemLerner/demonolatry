"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface AccordionProps {
  children: React.ReactNode;
  className?: string;
}

interface AccordionItemProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

interface AccordionTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

interface AccordionContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  ({ className, children }, ref) => (
    <div
      ref={ref}
      className={cn("space-y-1", className)}
    >
      {children}
    </div>
  )
);
Accordion.displayName = "Accordion";

const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, children, className }, ref) => (
    <div ref={ref} className={cn("border-b border-ink-border", className)}>
      {children}
    </div>
  )
);
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef<
  HTMLButtonElement,
  AccordionTriggerProps
>(({ value, children, className, disabled }, ref) => {
  const [expanded, setExpanded] = React.useState(false);
  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={expanded}
      aria-controls={`accordion-content-${value}`}
      disabled={disabled}
      className={cn(
        "flex w-full items-center justify-between py-4 min-h-[44px] text-left font-serif font-semibold text-ink hover:text-gold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-crimson focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--bg))]",
        className
      )}
      onClick={() => setExpanded((prev) => !prev)}
    >
      {children}
      <span className="text-crimson font-serif font-bold">
        {expanded ? "×" : "+"}
      </span>
    </button>
  );
});
AccordionTrigger.displayName = "AccordionTrigger";

const AccordionContent = React.forwardRef<
  HTMLDivElement,
  AccordionContentProps
>(({ value, children, className }, ref) => {
  const [expanded, setExpanded] = React.useState(false);
  return (
    <div
      ref={ref}
      id={`accordion-content-${value}`}
      className={cn(
        "overflow-hidden text-lead text-muted transition-all duration-300 ease-out",
        expanded ? "max-height-500 opacity-100 mt-2 pb-2" : "max-height-0 opacity-0 mt-0 pb-0",
        className
      )}
      style={{ maxHeight: expanded ? 500 : 0 }}
    >
      {expanded && <div className="pb-2">{children}</div>}
    </div>
  );
});
AccordionContent.displayName = "AccordionContent";

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
