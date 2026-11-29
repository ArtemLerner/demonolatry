"use client";

import * as React from "react";
import Link from "next/link";
import { Sigil } from "@/components/layout/signature";

const STORAGE_KEY = "domonolator:first-load-seen";

export function FirstLoadMoment({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = React.useState<"black" | "sigil" | "wordmark" | "done">(
    "black"
  );
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);

    const alreadySeen = sessionStorage.getItem(STORAGE_KEY) === "1";
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (alreadySeen || prefersReduced) {
      setStage("done");
      return;
    }

    // Black → sigil draws → wordmark fades → reveal hero
    const t1 = setTimeout(() => setStage("sigil"), 300);
    const t2 = setTimeout(() => setStage("wordmark"), 1700);
    const t3 = setTimeout(() => {
      setStage("done");
      sessionStorage.setItem(STORAGE_KEY, "1");
    }, 2600);

    const handleTap = () => {
      setStage("done");
      sessionStorage.setItem(STORAGE_KEY, "1");
    };
    window.addEventListener("pointerdown", handleTap, { once: true });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener("pointerdown", handleTap);
    };
  }, []);

  if (!mounted) return null;
  if (stage === "done") return <>{children}</>;

  const stageStyle = {
    black: { opacity: 1, visibility: "visible" },
    sigil: { opacity: 1, visibility: "visible" },
    wordmark: { opacity: 1, visibility: "visible" },
  }[stage];

  return (
    <div
      id="first-load-overlay"
      className="fixed inset-0 z-[1000] bg-ink-bg flex flex-col items-center justify-center transition-opacity duration-700"
      style={stageStyle as React.CSSProperties}
    >
      {stage === "sigil" && (
        <div className="relative">
          <Sigil size="xl" animate strokeColor="var(--gold)" />
        </div>
      )}
      {stage === "wordmark" && (
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <Sigil size="sm" animate strokeColor="var(--gold)" />
          <h1 className="font-serif font-semibold text-6xl text-ink tracking-tight leading-none">
            <span className="block text-gold tracking-[0.26em] uppercase text-[11px] mb-2">
              [BRAND NAME]
            </span>
            Occult Practitioner
          </h1>
        </div>
      )}
    </div>
  );
}

FirstLoadMoment.displayName = "FirstLoadMoment";
