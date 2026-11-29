# Payment Migration & Design Polish — Summary

## Overview

Replaced Stripe Checkout with a provider-agnostic payment system (NOWPayments crypto + manual bank/Payoneer) and applied premium design polish. All builds, unit tests (22), and e2e tests (6) pass.

---

## STEP 2 — Remove Stripe

### Deleted files
- `src/lib/stripe.ts` — Stripe client initialization
- `src/app/api/stripe/webhook/route.ts` — Stripe webhook handler

### Stripe references removed from
- `src/app/booking/success/page.tsx` — Stripe text → payment-agnostic messaging
- `src/app/booking/cancelled/page.tsx` — already clean
- `src/components/booking/booking-form.tsx` — "through Stripe" → "through your chosen method"
- `src/components/sections/how-it-works.tsx` — "through Stripe" → "through your chosen method"
- `src/components/sections/faq.tsx` — "Stripe Checkout" → chosen payment method
- `src/app/privacy/page.tsx` — "Stripe payment intent ID" → "External payment reference"
- `src/app/terms/page.tsx` — "Payment is processed through Stripe" → chosen payment method
- `src/app/admin/dashboard/page.tsx` — "Paid via Stripe" badge → status-based badge (paid/awaiting_payment/other)
- `src/app/api/admin/exports/bookings/route.ts` — `stripe_session_id` → `external_id`, `provider`, `paid_at`
- `scripts/seed.ts` — removed `stripe_session_id` / `stripe_payment_intent_id` fields
- `supabase/schema.sql` — removed Stripe columns, aligned payments table with new model
- `.env.example` — replaced Stripe section with NOWPayments + Manual sections
- `README.md` — replaced all Stripe sections with provider-agnostic payments

### Remaining "Stripe" mentions (acceptable — comments/migration only)
- `src/lib/payment/providers/nowpayments.ts:7` — explains why NOWPayments is used (Stripe unavailable in Ukraine)
- `.env.example:14` — same explanatory comment
- `supabase/migrations/002_payments.sql` — historical migration referencing old `stripe_session_id` column for data migration

### `package.json`
- Removed `stripe` dependency (`^23.2.0`)

---

## STEP 3 — Payment Provider Module (adapter pattern)

### New files
- `src/lib/payment/types.ts` — `PaymentProvider` interface, `CreatePaymentResult`, `VerifyWebhookResult`, `PaymentStatus`, `PaymentProviderName` ("crypto" | "manual")
- `src/lib/payment/providers/nowpayments.ts` — `CryptoProvider`: NOWPayments `/payment` API, HMAC SHA-512 IPN signature verification (`x-ipn-signature`), `/payment/{id}` polling
- `src/lib/payment/providers/manual.ts` — `ManualProvider`: no redirect, `awaiting_payment` status, `renderInstructions()` template with `{{name}}`, `{{service}}`, `{{price}}`, `{{bookingId}}`, `{{payoneerLink}}`, `{{bankDetails}}`
- `src/lib/payment/registry.ts` — `getProvider()`, `listProviders()` (manual always; crypto only if `NOWPAYMENTS_API_KEY` set), `isProviderAvailable()`
- `src/lib/payment/index.ts` — barrel re-exports

---

## STEP 4 — Booking Flow Changes

### Modified files
- `src/app/booking/page.tsx` — calls `listProviders()` server-side, passes `availableProviders` to `BookingForm`
- `src/components/booking/booking-form.tsx` — `selectedProvider` state, radio card group (Crypto USDT/BTC vs Bank/Payoneer), hidden `paymentProvider` input, provider-specific button text, trust signals
- `src/actions/booking.ts` — removed Stripe, inserts booking as "pending", calls `provider.createPayment()`, sets status "awaiting_payment", creates `payments` record, redirects to provider URL (crypto) or `/booking/success` (manual)
- `src/app/booking/success/page.tsx` — shows manual payment instructions when provider is "manual"
- `src/lib/validation.ts` — `bookingFormSchema` adds `paymentProvider` field (refine crypto|manual, default "manual")
- `src/types/index.ts` — `BookingStatus` = `pending|awaiting_payment|paid|completed|cancelled|refunded`; `Booking` has `externalId`, `paidAt`, `provider`; added `PaymentRecord` interface (fixed duplicate)

### Statuses
`pending` → `awaiting_payment` → `paid` / `completed` / `cancelled` / `refunded`

---

## STEP 5 — Database Migration

### `supabase/migrations/002_payments.sql`
- Adds `external_id`, `paid_at` to `bookings`
- Creates `payments` table (`id`, `booking_id`, `provider`, `amount_cents`, `currency`, `status`, `external_id` unique, `paid_at`, `created_at`)
- RLS policies, indexes
- Migrates `stripe_session_id` → `external_id`

### `supabase/schema.sql` (updated)
- `bookings`: `stripe_session_id`/`stripe_payment_intent_id` → `external_id`, `provider`, `paid_at`
- `payments`: provider-agnostic (removed `stripe_payment_intent_id`/`received_at`, added `provider`, `external_id`, `paid_at`, `created_at`)
- Indexes: `idx_bookings_external_id`, `idx_payments_*`

---

## STEP 6 — Admin Dashboard

### `src/app/admin/dashboard/page.tsx`
- `statuses` includes `awaiting_payment`
- Payment column shows status badge (paid=crimson, awaiting_payment=gold, other=muted)
- CSV export: `external_id`, `provider`, `paid_at` instead of `stripe_session_id`

---

## STEP 7 — Security

### `src/app/api/payments/webhook/route.ts`
- **HMAC SHA-512 signature verification** (NOWPayments `x-ipn-signature`)
- **Idempotency**: skips if booking already in target status
- **Rate limiting**: 60 webhooks/minute per IP via `rateLimit()`
- **Zod validation**: `WebhookResultSchema` validates provider verification result shape
- **Env secrets only**: `NOWPAYMENTS_API_KEY`, `NOWPAYMENTS_IPN_SECRET` never logged
- **Manual provider**: `verifyWebhook` throws (no webhook support)

### Other security (pre-existing)
- Honeypot (`website` field), Turnstile, rate limiting on booking form
- Zod v4 validation, IP hashing, httpOnly session cookie
- CSP/HSTS/X-Frame-Options configurable in `next.config.ts`

---

## STEP 8 — Tests & Documentation

### Unit tests (22 passing)
- `src/lib/payment/payment.test.ts` — ManualProvider (createPayment, renderInstructions, verifyWebhook throws), registry (listProviders, isProviderAvailable, getProvider), CryptoProvider webhook signature rejection

### E2e tests (6 passing)
- `tests/e2e/booking.test.ts` — homepage → booking, required field validation, all form fields present (updated button text regex)

### `.env.example`
- NOWPayments: `NOWPAYMENTS_API_KEY`, `NOWPAYMENTS_IPN_SECRET`, `NOWPAYMENTS_PAY_CURRENCY`
- Manual: `MANUAL_PAYONEER_LINK`, `MANUAL_BANK_DETAILS`, `MANUAL_PAYMENT_INSTRUCTIONS`
- Stripe section removed

### `README.md`
- Stack: provider-agnostic payments (NOWPayments crypto + manual bank/Payoneer)
- Section "2. Payments (provider-agnostic)" replaces "2. Stripe"
- Checklist and assumptions updated

---

## STEP 9 — Design Polish

### Visual system (already established, refined)
- Near-black base (`#0a0a0c`), crimson (`#8b1a1a`), gold (`#b8975a`)
- Cormorant Garamond (headings) + Inter (body)
- Sigil ornaments, candle-flicker glow, fade-in scroll animations

### New / changed
- `src/app/globals.css` — custom scrollbar (webkit), text selection (crimson glow)
- `public/favicon.svg` — brand favicon (sigil circle + cross)
- `public/og.png` — OG image SVG (1200×630)
- `src/app/not-found.tsx` — premium 404 page with sigil ornament
- `src/components/booking/booking-form.tsx` — trust signals row (Encrypted session / No card data stored / Turnstile protected)

---

## Deliverables Checklist

- [x] No Stripe left in active code (only comments/migration references)
- [x] File-by-file summary (this document)
- [x] Env checklist (`.env.example` — NOWPayments + Manual vars, no Stripe)
- [x] Assumptions (README §8 — provider-agnostic payments, manual always available)
- [x] Build passes (`npm run build`)
- [x] Unit tests pass (22/22, `npm test`)
- [x] E2e tests pass (6/6, `npx playwright test`)

---

## Environment Variables Required

| Variable | Purpose | Required |
|---|---|---|
| `NOWPAYMENTS_API_KEY` | NOWPayments merchant API key | For crypto payments |
| `NOWPAYMENTS_IPN_SECRET` | NOWPayments IPN webhook secret | For crypto webhook verification |
| `NOWPAYMENTS_PAY_CURRENCY` | Default crypto currency (e.g. usdt) | For crypto payments |
| `MANUAL_PAYONEER_LINK` | Payoneer request link | For manual payments |
| `MANUAL_BANK_DETAILS` | Bank transfer details | For manual payments |
| `MANUAL_PAYMENT_INSTRUCTIONS` | Email template (optional) | For manual payments |

---

## Assumptions

1. **Payments:** NOWPayments for crypto (USDT/BTC), manual bank/Payoneer fallback. Manual provider is always available even without NOWPayments keys.
2. **Webhook:** NOWPayments IPN sends to `/api/payments/webhook?provider=crypto` with HMAC SHA-512 `x-ipn-signature` header.
3. **Admin:** Manually marks payments as paid/cancelled/refunded in `/admin` for manual provider bookings.
4. **Currency:** USD; audience USA-based, operator in Ukraine (Stripe unavailable).
5. **Database:** Supabase (PostgreSQL) via service-role key on the server.
6. **Email:** Resend for transactional emails (client confirmations + admin notifications).
7. **Tests:** Vitest + jsdom for unit, Playwright (chromium) for e2e.
