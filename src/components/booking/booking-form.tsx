"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { bookingFormSchema, type BookingFormValues } from "@/lib/validation";
import { createBooking } from "@/actions/booking";
import { SERVICES, serviceByKey } from "@/config/services";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/ui/link";
import { TurnstileWidget } from "@/components/ui/turnstile-widget";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { SigilOrnament } from "@/components/layout/ornament";
import { listProviders, isProviderAvailable } from "@/lib/payment";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

function autoTimezone(): string {
  if (typeof Intl === "undefined") return "UTC";
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function BookingForm({
  defaultService,
  availableProviders = ["manual"],
}: {
  defaultService?: string;
  availableProviders?: ("crypto" | "manual")[];
}) {
  const methods = useForm({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      service: defaultService || "consultation",
      dateTime: "",
      timezone: autoTimezone(),
      message: "",
      consent: false,
      turnstileToken: "",
      paymentProvider: availableProviders[0] || "manual",
    },
  });

  const [status, setStatus] = React.useState<"idle" | "submitting" | "ok" | "error">("idle");
  const [serverMessage, setServerMessage] = React.useState("");
  const [turnstileToken, setTurnstileToken] = React.useState("");
  const [selectedProvider, setSelectedProvider] = React.useState(
    availableProviders[0] || "manual"
  );

  const minDateTime = React.useMemo(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }, []);

  const service = serviceByKey(methods.getValues("service"));

  const onSubmit = async (values: any) => {
    const v = values as BookingFormValues;
    setStatus("submitting");
    setServerMessage("");
    const formData = new FormData();
    formData.append("name", v.name);
    formData.append("email", v.email);
    formData.append("phone", v.phone);
    formData.append("service", v.service);
    formData.append("dateTime", v.dateTime);
    formData.append("timezone", v.timezone);
    formData.append("message", v.message);
    formData.append("consent", v.consent ? "true" : "false");
    formData.append("turnstileToken", turnstileToken);
    formData.append("website", ""); // honeypot

    try {
      const result = await createBooking(formData);
      if (result && (result as any).error) {
        setStatus("error");
        setServerMessage((result as any).error || "Submission failed.");
      } else {
        setStatus("ok");
      }
    } catch (e: any) {
      setStatus("error");
      setServerMessage(e?.message || "Submission failed. Try again.");
    }
  };

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit as any)}
      className="space-y-8"
    >
      <section className="relative">
        <div className="container">
          <FadeInOnScroll delay={0.1}>
            <div className="section-eyebrow mb-2">Book a session</div>
            <h2 className="text-5xl md:text-6xl font-serif font-semibold mb-4 leading-tight">
              Reserve your working
            </h2>
            <p className="section-desc">
              Pick a service, choose your date and time, and complete payment
              through your chosen method. Your card details never touch this site.
            </p>
          </FadeInOnScroll>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <FadeInOnScroll delay={0.2}>
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4 opacity-50 group-hover:opacity-100 transition-opacity">
                  <SigilOrnament size="sm" />
                  <span className="text-[10px] font-mono text-foreground-dim uppercase tracking-widest">
                    Select service
                  </span>
                </div>
                <label className="block text-sm font-medium mb-2 text-foreground">
                  Service
                </label>
                <select
                  className="w-full rounded-md border border-ink-border bg-surface text-foreground px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-crimson"
                  defaultValue={defaultService || "consultation"}
                  onChange={(e) => methods.setValue("service", e.target.value as any)}
                >
                  {SERVICES.filter((s) => s.active).map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.name} — ${(s.price / 100).toFixed(2)} ({s.durationMin} min)
                    </option>
                  ))}
                </select>
                <p className="mt-3 text-[12px] text-foreground-dim">
                  {service ? service.description : ""}
                </p>
              </Card>
            </FadeInOnScroll>

            <FadeInOnScroll delay={0.3}>
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4 opacity-50 group-hover:opacity-100 transition-opacity">
                  <SigilOrnament size="sm" />
                  <span className="text-[10px] font-mono text-foreground-dim uppercase tracking-widest">
                    Date &amp; time
                  </span>
                </div>
                <label className="block text-sm font-medium mb-2 text-foreground">
                  Preferred date &amp; time
                </label>
                <Input
                  type="datetime-local"
                  min={minDateTime}
                  value={methods.getValues("dateTime")}
                  onChange={(e) => methods.setValue("dateTime", e.target.value)}
                  required
                />
                <p className="mt-3 text-[12px] text-foreground-dim">
                  Your timezone: {methods.getValues("timezone")}
                </p>
              </Card>
            </FadeInOnScroll>

            <FadeInOnScroll delay={0.4}>
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4 opacity-50 group-hover:opacity-100 transition-opacity">
                  <SigilOrnament size="sm" />
                  <span className="text-[10px] font-mono text-foreground-dim uppercase tracking-widest">
                    Your details
                  </span>
                </div>
                <Input
                  label="Full name"
                  placeholder="Your name"
                  value={methods.getValues("name")}
                  onChange={(e) => methods.setValue("name", e.target.value)}
                  required
                />
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  value={methods.getValues("email")}
                  onChange={(e) => methods.setValue("email", e.target.value)}
                  required
                />
                <Input
                  label="Phone (optional)"
                  placeholder="+1 (555) 000-0000"
                  value={methods.getValues("phone")}
                  onChange={(e) => methods.setValue("phone", e.target.value)}
                />
              </Card>
            </FadeInOnScroll>
          </div>

          <FadeInOnScroll delay={0.5}>
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4 opacity-50 group-hover:opacity-100 transition-opacity">
                <SigilOrnament size="sm" />
                <span className="text-[10px] font-mono text-foreground-dim uppercase tracking-widest">
                  Message
                </span>
              </div>
              <label className="block text-sm font-medium mb-2 text-foreground">
                What brings you here? (brief)
              </label>
              <Textarea
                rows={3}
                placeholder="A few sentences about the working you have in mind…"
                value={methods.getValues("message")}
                onChange={(e) => methods.setValue("message", e.target.value)}
              />
              <p className="mt-3 text-[12px] text-foreground-dim">
                Please do not include health, financial, or other sensitive
                personal data in this field.
              </p>
            </Card>
          </FadeInOnScroll>

          <FadeInOnScroll delay={0.6}>
            <Card className="p-6 border-crimson/10 bg-crimson-surface/30">
              <div className="flex items-start gap-3">
                <Checkbox
                  label={
                    <>
                      I consent to my contact details being stored to process
                      this booking, and I understand services are for spiritual
                      and entertainment purposes only — no guaranteed outcomes,
                      not medical/legal/financial advice.
                    </>
                  }
                  required
                  checked={methods.getValues("consent")}
                  onChange={(checked) => methods.setValue("consent", checked)}
                />
              </div>
              <div className="mt-6 flex justify-end">
                <TurnstileWidget
                  siteKey={TURNSTILE_SITE_KEY}
                  onVerify={setTurnstileToken}
                  onError={() => setServerMessage("Verification failed. Try again.")}
                  className="w-full"
                />
              </div>
            </Card>
          </FadeInOnScroll>

          <FadeInOnScroll delay={0.7}>
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4 opacity-50 group-hover:opacity-100 transition-opacity">
                <SigilOrnament size="sm" />
                <span className="text-[10px] font-mono text-foreground-dim uppercase tracking-widest">
                  Payment method
                </span>
              </div>
              <label className="block text-sm font-medium mb-3 text-foreground">
                How would you like to pay?
              </label>
              <div className="grid gap-3">
                {availableProviders.map((p) => (
                  <label
                    key={p}
                    className={`flex items-center gap-3 rounded-lg border p-4 transition-all ${
                      selectedProvider === p
                        ? "border-crimson bg-crimson-surface/30 shadow-[0_0_20px_rgba(139,26,26,0.10)]"
                        : "border-ink-border hover:border-crimson/50 hover:bg-surface-hover"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentProvider"
                      value={p}
                      checked={selectedProvider === p}
                      onChange={() => setSelectedProvider(p)}
                      className="w-4 h-4 text-crimson border-ink-border focus:ring-crimson"
                    />
                    <div>
                      <div className="text-sm font-semibold text-foreground">
                        {p === "crypto" ? "Crypto (USDT / BTC)" : "Bank / Payoneer"}
                      </div>
                      <div className="text-xs text-foreground-dim">
                        {p === "crypto"
                          ? "Instant payment via NOWPayments. No card data stored."
                          : "Pay by bank transfer or Payoneer request link. We’ll confirm manually."}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
              <input
                name="paymentProvider"
                type="hidden"
                value={selectedProvider}
              />
            </Card>
          </FadeInOnScroll>

          <FadeInOnScroll delay={0.8}>
            <div className="grid gap-3">
              <Button
                variant="primary"
                type="submit"
                disabled={status === "submitting"}
                className="w-full py-3.5 text-lg font-medium"
              >
                {status === "submitting"
                  ? "Creating payment…"
                  : selectedProvider === "crypto"
                  ? "Proceed to crypto payment"
                  : "Book and await payment instructions"}
              </Button>
              {status === "ok" && (
                <p className="text-sm text-gold text-center">
                  Redirecting to payment…
                </p>
              )}
              {status === "error" && serverMessage && (
                <p className="text-sm text-crimson text-center">{serverMessage}</p>
              )}
            </div>
            <div className="flex items-center justify-center gap-4 text-[11px] text-foreground-dim/60">
              <span className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-crimson" />
                Encrypted session
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-crimson" />
                No card data stored
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-crimson" />
                Turnstile protected
              </span>
            </div>
            <p className="text-[11px] text-foreground-dim/40 text-center mt-2">
              Crypto payments are processed by NOWPayments.
            </p>
          </FadeInOnScroll>
        </div>
      </section>
    </form>
  );
}
