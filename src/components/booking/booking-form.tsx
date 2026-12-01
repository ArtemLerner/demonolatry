"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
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
  const methods = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema) as any,
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      service: defaultService || "consultation",
      dateTime: "",
      timezone: "",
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

  // Set timezone on client only to avoid hydration mismatch (server timezone !== browser timezone)
  React.useEffect(() => {
    methods.setValue("timezone", autoTimezone());
  }, [methods]);

  const minDateTime = React.useMemo(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }, []);

  const service = serviceByKey(methods.getValues("service"));

  const onSubmit = async (values: BookingFormValues) => {
    setStatus("submitting");
    setServerMessage("");

    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("email", values.email);
    formData.append("phone", values.phone);
    formData.append("service", values.service);
    formData.append("dateTime", values.dateTime);
    formData.append("timezone", values.timezone);
    formData.append("message", values.message);
    formData.append("consent", values.consent ? "true" : "false");
    formData.append("turnstileToken", turnstileToken);
    formData.append("website", ""); // honeypot
    formData.append("paymentProvider", values.paymentProvider);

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
      onSubmit={methods.handleSubmit(onSubmit)}
      className="space-y-8"
    >
      <section className="relative">
        <div className="container">
          <div className="text-center mb-12">
            <div className="section-eyebrow block mb-2 text-sm">Book a session</div>
            <div className="w-12 h-[1px] bg-crimson mx-auto mb-6" />
            <p className="section-desc mx-auto max-w-xl">
              Your card details never touch this site.
            </p>
          </div>

          {/* Service + Date side by side */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="p-8 rounded border border-hairline bg-surface border-t-2 border-t-crimson/30">
              <div className="flex items-center gap-2 mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
                <span className="w-1 h-1 rounded-full bg-crimson" />
                <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                  Select service
                </span>
              </div>
              <label className="field-label">Service</label>
              <Controller
                name="service"
                control={methods.control}
                render={({ field }) => (
                  <select
                    {...field}
                    className="field w-full mt-2 rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                  >
                    {SERVICES.filter((s) => s.active).map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.name} — ${(s.price / 100).toFixed(2)} ({s.durationMin} min)
                      </option>
                    ))}
                  </select>
                )}
              />
              <p className="mt-3 text-[12px] text-muted">
                {service ? service.description : ""}
              </p>
            </div>

            <div className="p-8 rounded border border-hairline bg-surface border-t-2 border-t-crimson/30">
              <div className="flex items-center gap-2 mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
                <span className="w-1 h-1 rounded-full bg-crimson" />
                <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                  Date &amp; time
                </span>
              </div>
              <label className="field-label">Preferred date &amp; time</label>
              <Controller
                name="dateTime"
                control={methods.control}
                render={({ field }) => (
                  <Input
                    type="datetime-local"
                    min={minDateTime}
                    {...field}
                    suppressHydrationWarning
                    className="w-full mt-2 rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                  />
                )}
              />
              <p className="mt-3 text-[12px] text-muted" suppressHydrationWarning>
                Your timezone: {methods.getValues("timezone") || "—"}
              </p>
            </div>
          </div>

          {/* Your details full width */}
          <div className="p-8 rounded border border-hairline bg-surface border-t-2 border-t-crimson/30">
            <div className="flex items-center gap-2 mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
              <span className="w-1 h-1 rounded-full bg-crimson" />
              <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                Your details
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Controller
                name="name"
                control={methods.control}
                render={({ field }) => (
                  <Input
                    label="Full name"
                    placeholder="Your name"
                    {...field}
                    required
                    className="w-full rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                  />
                )}
              />
              <Controller
                name="email"
                control={methods.control}
                render={({ field }) => (
                  <Input
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    {...field}
                    required
                    className="w-full rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                  />
                )}
              />
              <Controller
                name="phone"
                control={methods.control}
                render={({ field }) => (
                  <Input
                    label="Phone (optional)"
                    placeholder="+1 (555) 000-0000"
                    {...field}
                    className="w-full rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                  />
                )}
              />
            </div>
          </div>

          {/* Message full width */}
          <div className="p-8 rounded border border-hairline bg-surface border-t-2 border-t-crimson/30">
            <div className="flex items-center gap-2 mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
              <span className="w-1 h-1 rounded-full bg-crimson" />
              <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
                Message
              </span>
            </div>
            <label className="field-label">What brings you here? (brief)</label>
            <Controller
              name="message"
              control={methods.control}
              render={({ field }) => (
                <Textarea
                  rows={4}
                  placeholder="A few sentences about the working you have in mind…"
                  {...field}
                  hint="Please do not include health, financial, or other sensitive personal data in this field."
                  className="w-full mt-2 rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                />
              )}
            />
          </div>

          {/* Consent + payment */}
          <div className="p-8 rounded border border-hairline bg-surface border-crimson/10 bg-crimson-surface/30">
            <div className="flex items-start gap-3 mb-6">
              <Controller
                name="consent"
                control={methods.control}
                render={({ field }) => (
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
                    checked={field.value as boolean}
                    onChange={(v) => field.onChange(v)}
                  />
                )}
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
                <input
                  name="paymentProvider"
                  type="hidden"
                  value={selectedProvider}
                />
              </div>
            </div>
          </div>

          {/* Submit */}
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
        </div>
      </section>
    </form>
  );
}
