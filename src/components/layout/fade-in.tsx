"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function FadeInOnScroll({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const [visible, setVisible] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const style = {
    animationDelay: `${delay}s`,
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0)" : "translateY(16px)",
    transition: visible
      ? "opacity 0.8s ease, transform 0.8s ease"
      : "opacity 0s ease, transform 0s ease",
  };

  if (process.env.NODE_ENV === "development" && !visible) {
    // render content hidden until it enters viewport
  }

  return (
    <div ref={ref} className={cn(className)} style={style}>
      {children}
    </div>
  );
}
