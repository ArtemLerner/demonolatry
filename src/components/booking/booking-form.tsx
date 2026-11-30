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
import { Link } from "@/components/ui/link";
import { TurnstileWidget } from "@/components/ui/turnstile-widget";
import { FadeInOnScroll } from "@/components/layout/fade-in";
import { Sigil } from "@/components/layout/signature";
import { CandleFlame } from "@/components/layout/signature";
import { listProviders } from "@/lib/payment";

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
            <div className="text-center mb-12">
              <div className="section-eyebrow block mb-2 text-sm">Book a session</div>
              <h2 className="font-serif font-semibold text-ink mb-4 leading-none">
                Reserve your working
              </h2>
              <div className="w-12 h-[1px] bg-crimson mx-auto mb-6" />
              <p className="section-desc mx-auto max-w-xl">
                Pick a service, choose your date and time, and complete payment
                through your chosen method. Your card details never touch this
                site.
              </p>
            </div>
          </FadeInOnScroll>

          {/* Service + Date side by side */}
          <div className="grid gap-6 md:grid-cols-2">
            <FadeInOnScroll delay={0.2}>
              <div className="p-8 rounded border border-hairline bg-surface border-t-2 border-t-crimson/30">
                <div className="flex items-center gap-2 mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
                  <span className="w-1 h-1 rounded-full bg-crimson" />
                  <Sigil size="sm" className="opacity-50 ml-1" />
                  <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                    Select service
                  </span>
                </div>
                <label className="field-label">Service</label>
                <select
                  className="field"
                  defaultValue={defaultService || "consultation"}
                  onChange={(e) => methods.setValue("service", e.target.value as any)}
                >
                  {SERVICES.filter((s) => s.active).map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.name} — ${(s.price / 100).toFixed(2)} ({s.durationMin} min)
                    </option>
                  ))}
                </select>
                <p className="mt-3 text-[12px] text-muted">
                  {service ? service.description : ""}
                </p>
              </div>
            </FadeInOnScroll>

            <FadeInOnScroll delay={0.3}>
              <div className="p-8 rounded border border-hairline bg-surface border-t-2 border-t-crimson/30">
                <div className="flex items-center gap-2 mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
                  <span className="w-1 h-1 rounded-full bg-crimson" />
                  <CandleFlame className="w-3 h-3 ml-1" />
                  <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                    Date &amp; time
                  </span>
                </div>
                <label className="field-label">Preferred date &amp; time</label>
                <Input
                  type="datetime-local"
                  min={minDateTime}
                  value={methods.getValues("dateTime")}
                  onChange={(e) => methods.setValue("dateTime", e.target.value)}
                  required
                />
                <p className="mt-3 text-[12px] text-muted">
                  Your timezone: {methods.getValues("timezone")}
                </p>
              </div>
            </FadeInOnScroll>
          </div>

          {/* Your details full width */}
          <FadeInOnScroll delay={0.4}>
            <div className="p-8 rounded border border-hairline bg-surface border-t-2 border-t-crimson/30">
              <div className="flex items-center gap-2 mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
                <span className="w-1 h-1 rounded-full bg-crimson" />
                <Sigil size="sm" className="opacity-50 ml-1" />
                <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                  Your details
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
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
              </div>
            </div>
          </FadeInOnScroll>

          {/* Message full width */}
          <FadeInOnScroll delay={0.5}>
            <div className="p-8 rounded border border-hairline bg-surface border-t-2 border-t-crimson/30">
              <div className="flex items-center gap-2 mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
                <span className="w-1 h-1 rounded-full bg-crimson" />
                <Sigil size="sm" className="opacity-50 ml-1" />
                <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                  Message
                </span>
              </div>
              <label className="field-label">What brings you here? (brief)</label>
              <Textarea
                rows={4}
                placeholder="A few sentences about the working you have in mind…"
                value={methods.getValues("message")}
                onChange={(e) => methods.setValue("message", e.target.value)}
                hint="Please do not include health, financial, or other sensitive personal data in this field."
              />
            </div>
          </FadeInOnScroll>

          {/* Consent + payment */}
          <FadeInOnScroll delay={0.6}>
            <div className="p-8 rounded border border-hairline bg-surface border-crimson/10 bg-crimson-surface/30">
              <div className="flex items-start gap-3 mb-6">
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
              <div className="mb-6">
                <div className="flex items-start gap-3 mb-6">
                  <TurnstileWidget
                    siteKey={TURNSTILE_SITE_KEY}
                    onVerify={setTurnstileToken}
                    onError={() => setServerMessage("Verification failed. Try again.")}
                    className="w-full"
                  />
                </div>
                <div className="flex items-center gap-2 mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
                  <Sigil size="sm" className="opacity-50" />
                  <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                    Payment method
                  </span>
                </div>
                <label className="field-label">How would you like to pay?</label>
                <div className="grid gap-3">
                  {availableProviders.map((p) => (
                    <label
                      key={p}
                      className={`flex items-center gap-3 rounded border p-4 transition-all ${
                        selectedProvider === p
                          ? "border-crimson bg-crimson-surface/30 shadow-glow"
                          : "border-hairline hover:border-crimson/50 hover:bg-surface-hover"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentProvider"
                        value={p}
                        checked={selectedProvider === p}
                        onChange={() => setSelectedProvider(p)}
                        className="w-4 h-4 text-crimson border-hairline focus:ring-crimson"
                      />
                      <div>
                        <div className="text-sm font-semibold text-ink">
                          {p === "crypto" ? "Crypto (USDT / BTC)" : "Bank / Payoneer"}
                        </div>
                        <div className="text-xs text-muted">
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
              </div>
            </div>
          </FadeInOnScroll>

          {/* Submit */}
          <FadeInOnScroll delay={0.8}>
            <div className="grid gap-3">
              <Button
                variant="primary"
                type="submit"
                disabled={status === "submitting"}
                className="w-full py-4 text-lg font-medium min-h-[52px]"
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
            <div className="flex items-center justify-center gap-4 text-[11px] text-muted/60">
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
            <p className="text-[11px] text-muted/40 text-center mt-2">
              Crypto payments are processed by NOWPayments.
            </p>
          </FadeInOnScroll>
        </div>
      </section>
    </form>
  );
}
