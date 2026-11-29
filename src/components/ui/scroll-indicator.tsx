"use client";

import * as React from "react";

export function ScrollIndicator() {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 120);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 opacity-60 hover:opacity-100 transition-opacity pointer-events-none">
      <span className="text-[10px] text-ink-muted uppercase tracking-widest font-medium">
        Scroll
      </span>
      <div className="w-px h-4 bg-ink-border animate-bounce" />
    </div>
  );
}
