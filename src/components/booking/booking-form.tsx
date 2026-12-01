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

export function BookingForm({
  defaultService,
}: {
  defaultService?: string;
}) {
  const methods = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema) as any,
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      service: defaultService || "consultation",
      message: "",
      consent: false,
      turnstileToken: "",
    },
  });

  const [status, setStatus] = React.useState<"idle" | "submitting" | "ok" | "error">("idle");
  const [serverMessage, setServerMessage] = React.useState("");
  const [turnstileToken, setTurnstileToken] = React.useState("");
  const [hasPageCode, setHasPageCode] = React.useState(false);

  const service = serviceByKey(methods.getValues("service"));

  const onSubmit = async (values: BookingFormValues) => {
    setStatus("submitting");
    setServerMessage("");

    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("email", values.email);
    formData.append("phone", values.phone);
    formData.append("hasPageCode", values.hasPageCode ? "true" : "false");
    formData.append("pageCode", values.pageCode || "");
    formData.append("service", values.service);
    formData.append("message", values.message);
    formData.append("consent", values.consent ? "true" : "false");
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
      onSubmit={methods.handleSubmit(onSubmit)}
      className="space-y-8"
    >
      <section className="relative">
        <div className="container">
          <div className="text-center mb-12">
            <div className="section-eyebrow block mb-2 text-sm">Book a session</div>
            <div className="w-12 h-[1px] bg-crimson mx-auto mb-6" />
            <p className="section-desc mx-auto max-w-xl">
              Maragel will contact you within 24 hours via WhatsApp or email to
              confirm your service and payment details.
            </p>
          </div>

          {/* Service */}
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
                    label="WhatsApp number"
                    placeholder="+1 (555) 000-0000"
                    {...field}
                    required
                    className="w-full rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                  />
                )}
              />
              <div className="space-y-3">
                <div className="flex items-center gap-3 mb-2">
                  <Controller
                    name="hasPageCode"
                    control={methods.control}
                    render={({ field }) => (
                      <input
                        type="checkbox"
                        checked={field.value === true}
                        onChange={(e) => {
                          field.onChange(e.target.checked);
                          setHasPageCode(e.target.checked);
                        }}
                        className="w-4 h-4 text-crimson border-hairline focus:ring-crimson"
                      />
                    )}
                  />
                  <label className="text-sm font-medium text-ink cursor-pointer">
                    I have a page code
                  </label>
                </div>
                {hasPageCode && (
                  <Controller
                    name="pageCode"
                    control={methods.control}
                    render={({ field }) => (
                      <Input
                        label="Page code (full code)"
                        placeholder="Enter your page code here"
                        {...field}
                        className="w-full rounded border border-hairline bg-surface text-ink px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-crimson"
                      />
                    )}
                  />
                )}
              </div>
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

          {/* Consent */}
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
              {status === "submitting" ? "Sending request…" : "Request booking"}
            </Button>
            {status === "ok" && (
              <p className="text-sm text-gold text-center">
                Request sent. Maragel will contact you shortly.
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
        </div>
      </section>
    </form>
  );
}
