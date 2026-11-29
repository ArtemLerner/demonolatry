"use client";

import * as React from "react";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface NewsletterProps {
  onSubmit: (email: string) => Promise<void>;
}

export default function Newsletter({ onSubmit }: NewsletterProps) {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "sending" | "ok" | "error">("idle");
  const [message, setMessage] = React.useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setMessage("");
    try {
      await onSubmit(email);
      setStatus("ok");
      setMessage("Thanks — you're on the list.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Try again.");
    }
  };

  return (
    <section id="newsletter" className="relative section">
      <div className="container relative">
        <div className="absolute inset-0 -z-10 bg-surface/40 rounded-2xl" />
        <FadeInOnScroll delay={0.1}>
          <div className="section-eyebrow mb-2">Newsletter</div>
          <h2 className="text-5xl md:text-6xl font-serif font-semibold mb-4 leading-tight">
            Join the list
          </h2>
          <p className="text-lg text-foreground-muted mb-10 max-w-md mx-auto leading-relaxed">
            Occasional word on new workings, openings, and availability. No
            spam.
          </p>
        </FadeInOnScroll>

        <form
          onSubmit={handleSubmit}
          className="max-w-md mx-auto space-y-4"
        >
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full"
          />
          <Button
            variant="primary"
            type="submit"
            disabled={status === "sending"}
            className="w-full py-3"
          >
            {status === "sending" ? "Signing up…" : "Sign up"}
          </Button>
          {status === "ok" && (
            <p className="text-sm text-gold text-center">{message}</p>
          )}
          {status === "error" && (
            <p className="text-sm text-crimson text-center">{message}</p>
          )}
        </form>
      </div>
    </section>
  );
}
