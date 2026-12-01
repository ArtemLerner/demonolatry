"use client";

import * as React from "react";
import { Sigil } from "@/components/layout/signature";

const STORAGE_KEY = "domonolator:first-load-seen";

export function FirstLoadMoment({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = React.useState<"black" | "sigil" | "wordmark" | "done">(
    "black"
  );
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));

    const alreadySeen = sessionStorage.getItem(STORAGE_KEY) === "1";
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (alreadySeen || prefersReduced) {
      const doneFrame = requestAnimationFrame(() => setStage("done"));
      return () => {
        cancelAnimationFrame(frame);
        cancelAnimationFrame(doneFrame);
      };
    }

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
      cancelAnimationFrame(frame);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener("pointerdown", handleTap);
    };
  }, []);

  if (!mounted) return null;
  if (stage === "done") return <>{children}</>;

  return (
    <div
      id="first-load-overlay"
      data-stage={stage}
    >
      {stage === "sigil" && (
        <div className="relative">
          <Sigil size="xl" animate strokeColor="var(--gold)" className="opacity-10" />
        </div>
      )}
      {stage === "wordmark" && (
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <Sigil size="sm" animate strokeColor="var(--gold)" className="opacity-10" />
          <h1 className="font-serif font-semibold text-6xl text-ink tracking-tight leading-none">
            <span className="block text-gold tracking-[0.26em] uppercase text-[11px] mb-2">
              Maragel
            </span>
            Occult Practitioner
          </h1>
        </div>
      )}
    </div>
  );
}

FirstLoadMoment.displayName = "FirstLoadMoment";
