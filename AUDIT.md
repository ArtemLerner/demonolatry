# AUDIT.md — domonolator Security & Readiness Audit (Stage 1)

**Project:** domonolator — booking/payments site (Maragel)
**Domain:** demonolatry.artemlerner.biz.ua (Vercel)
**Stack:** Next.js 16.4.6 App Router + Turbopack, React 19.3.0, Tailwind 4.3.3, Supabase (PostgreSQL + RLS), Resend, NOWPayments (crypto), Cloudflare Turnstile, Vitest + jsdom
**Audit date:** 2026-12-01
**Stage:** 1 — audit only. No code changes. Do NOT proceed to Stage 2 until this report is read and "продолжай" is received.

---

## Scope

Audited: build config, dependencies, env var surface, security headers, auth/session, booking flow, payment webhook, database schema + migrations, validation, tests, accessibility, performance surface. Env file `.env` exists locally but is gitignored and was NOT read or printed (per security constraint).

---

## Priorities

- **Critical** — must fix before production deploy / real payments
- **Important** — should fix before launch; lowers exploit surface
- **Desirable** — hardening / polish for a mature production posture

---

## 1. Build & Dependencies

| Item | Finding | Priority |
|------|---------|----------|
| Next.js / React versions | Next 16.4.6, React 19.3.0, Turbopack. Current and consistent. | — |
| Tailwind | v4.3.3 with `@tailwindcss/turbopack` loader in `next.config.ts`. | — |
| TypeScript | `tsconfig.json` strict: true, noEmit: true. Build previously fixed TS errors in `webhook.test.ts` (NODE_ENV read-only, tuple cast). | — |
| Lint | `eslint` v9 with `eslint-config-next: 16.4.6`. No lint run performed in this audit (Stage 1 = no changes, but lint should be run before Stage 2). | Important |
| Tests | Vitest 5.1.2 + jsdom. 36 tests pass (booking validation + payment webhook + CSV export + payment provider). Playwright e2e installed but no e2e tests found. | — |
| Dependency freshness | `resend ^6.41.0`, `jose ^6.2.18`, `zod ^4.6.7`, `@supabase/ssr ^0.12.7`, `bcryptjs ^3.0.3`. `npm audit` not yet run. | Important |
| Unused/legacy DB columns | `bookings.stripe_session_id`, `stripe_payment_intent_id` kept for backward compat (noted in `002_payments.sql`). Harmless but dead. | Desirable |

**Recommendation:** run `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run test`, and `npm audit` before Stage 2.

---

## 2. Environment Variables

`.env` exists locally and is gitignored via `.env*` (correct). `.env.example` documents every required var with placeholder values.

Required env (from `.env.example`):

| Var | Purpose | Status |
|-----|---------|--------|
| `NEXT_PUBLIC_SITE_URL` | Site base URL (success/cancel/IPN URLs, metadata) | placeholder in example |
| `NEXT_PUBLIC_SITE_NAME` | Brand name | placeholder |
| `ADMIN_EMAIL` | Admin notification recipient | placeholder (`hello@example.com`) |
| `FROM_EMAIL` | Resend sender (must be verified domain) | placeholder |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | placeholder |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key (browser-safe) | placeholder |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role (server-only, bypasses RLS) | placeholder |
| `NOWPAYMENTS_API_KEY` | Crypto payments (gated) | placeholder |
| `NOWPAYMENTS_IPN_SECRET` | IPN webhook HMAC secret | placeholder |
| `NOWPAYMENTS_PAY_CURRENCY` | Default crypto currency | `usdt` |
| `MANUAL_PAYONEER_LINK` / `MANUAL_BANK_DETAILS` / `MANUAL_PAYMENT_INSTRUCTIONS` | Manual payment instructions | placeholders |
| `RESEND_API_KEY` | Transactional email | placeholder (`re_...`) |
| `SESSION_SECRET` | JWT session signing (generate: `openssl rand -base64 32`) | placeholder |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Turnstile form protection | placeholders |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Optional admin alerts | optional |

**Critical:** `SESSION_SECRET`, `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NOWPAYMENTS_API_KEY`, `NOWPAYMENTS_IPN_SECRET`, `TURNSTILE_SECRET_KEY`, `ADMIN_EMAIL`, `FROM_EMAIL` must be set to real values in Vercel before deploy. `FROM_EMAIL`/`ADMIN_EMAIL` must be a verified sender domain in Resend, or emails silently fail (this was a previously fixed bug — the code now throws instead of falling back to `hello@example.com`).

**Security constraint reaffirmed:** `.env` must not be committed; never paste secret values in chat; never print `.env` contents.

---

## 3. Security Headers (middleware.ts)

Applied to **every** response via `securityHeaders()`:

| Header | Value | Assessment |
|--------|-------|------------|
| `Content-Security-Policy` | `default-src 'self'`, `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://js.challenges.cloudflare.com`, `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: https:`, `font-src 'self'`, `connect-src 'self' https:`, `frame-src 'self' https://challenges.cloudflare.com`, `base-uri 'self'`, `form-action 'self'`, `object-src 'none'`, `block-all-mixed-content`, `upgrade-insecure-requests` | Good baseline. `'unsafe-inline'` on script/style is a weakness (needed for inline styles/scripts); consider nonces or `strict-dynamic` in future. `connect-src 'self' https:` allows connections to *any* HTTPS origin — narrow to known domains if possible. |
| `X-Content-Type-Options` | `nosniff` | ✅ |
| `X-Frame-Options` | `DENY` | ✅ clickjacking protection |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | ✅ |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` | ✅ |

**Important:** CSP `script-src` includes `'unsafe-inline'`. If any inline script is added later (analytics, chat widget), it will execute. Consider moving to hash/nonce-based CSP before launch.

---

## 4. Authentication & Sessions (`src/lib/auth.ts`)

- JWT signed with `jose` HS256, 8-hour expiry, `httpOnly`, `sameSite: strict`, `secure` in production.
- `createSession` throws if `SESSION_SECRET` missing (fail closed).
- `getSession` returns null on any verify failure (fail closed).
- `requireAdmin()` redirects to `/admin/login` when no session.
- Session cookie not cleared on logout? `destroySession()` sets maxAge 0 — present.

**Important:** `SESSION_SECRET` must be a high-entropy random string (32+ bytes base64). With the placeholder value, signing fails and admin routes break. Rotate after first deploy.

**Desirable:** add session rotation on login, and a re-authentication gate for sensitive admin actions (export CSV, booking status changes).

---

## 5. Booking Flow (`src/actions/booking.ts`, `src/components/booking/booking-form.tsx`)

**Simplified form:** name, email, WhatsApp phone (required, `+` prefix, min 10 chars), service, message, consent checkbox, Turnstile token, honeypot (`website` field). No date/time, no timezone, no payment provider, no page code.

**Server-side protections in `createBooking`:**
1. Honeypot check — rejects if `website` non-empty.
2. IP-based rate limit: 10 submissions per 10 minutes per IP (in-memory store — see rate-limiting caveat below).
3. Zod schema validation (`bookingFormSchema`).
4. Turnstile verification (secret-key check; dev-only bypass when secret missing).
5. Service active check via `serviceByKey`.
6. DB writes via `createSupabaseServiceRole()` (bypasses RLS — server-side only, correct).
7. Sanitized message (`sanitizeText` strips HTML).
8. Admin + client emails via Resend (getters throw if env missing — no silent fallback).
9. Redirect to `/booking/success?booking_id=...`.

**Success page:** English copy ("Booking received. Maragel will contact you within 24 hours via WhatsApp or email."), booking reference card, "what happens next" section, return-home link.

**Findings:**
| # | Issue | Priority |
|---|-------|----------|
| 1 | Rate limit store is in-memory per-process. On Vercel/serverless each invocation is isolated, so limits are **not shared** and can be bypassed by distributing requests. | Important |
| 2 | No CSRF token on the booking POST. Relies on Turnstile + SameSite=strict session cookies. Turnstile provides strong bot protection; acceptable but defense-in-depth would add a double-submit CSRF token. | Desirable |
| 3 | `createBooking` redirects on success; email failures are logged but do not block the redirect (client gets success page even if email failed). This is intentional (booking saved; emails are best-effort) but means a client may see "received" while admin never gets notified. | Important |
| 4 | Turnstile widget hides entirely when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is unset — in dev the form submits without protection and no visible warning. | Desirable |
| 5 | Success page shows hardcoded service name "Occult Consultation & Ritual Guidance" instead of the booked service. | Desirable |

---

## 6. Payment Webhook (`src/app/api/payments/webhook/route.ts`)

**Protections:**
- IP rate limit: 60 webhooks/minute per IP (in-memory — same bypass caveat).
- Provider lookup via `?provider=crypto` query param; 400 for missing/unknown provider.
- Provider signature verification before any state change (HMAC-SHA512 for NOWPayments).
- Webhook result shape validated with Zod (`WebhookResultSchema`).
- Idempotency: checks `idempotency_key` on payments table; skips if already processed.
- Amount cross-check: paid amount must match `booking.price_cents` within ±1 cent, else 409.
- Idempotent skip if booking already in target status.
- Upsert payment record with `external_id` (unique) and `idempotency_key`.
- Emails sent only on genuine status transition to `paid`.
- Never logs full webhook bodies or secrets.

**NOWPayments provider (`src/lib/payment/providers/nowpayments.ts`):**
- HMAC-SHA512 signature verification via Web Crypto API.
- Dev-only bypass when `NOWPAYMENTS_IPN_SECRET` missing (warns, allows).
- Status mapping: `finished`/`confirmed` → paid; `failed`/`rejected` → cancelled; `refunded` → refunded; **default → paid** (treats unknown final states as paid to avoid stuck bookings).

**Findings:**
| # | Issue | Priority |
|---|-------|----------|
| 1 | `verifyWebhook` default case maps unknown final statuses to `paid`. A malformed/unexpected provider status could mark a booking paid without actual funds. | Critical |
| 2 | `amount_cents` tolerance of ±1 cent. For crypto, exchange-rate rounding could exceed this; consider tolerance in cents or percentage. | Desirable |
| 3 | `idempotency_key` uniqueness check uses `.single()` which throws if multiple rows match — but the unique partial index prevents duplicates, so safe. | — |
| 4 | Webhook emails use `getFromEmail()` / `getAdminEmail()` which throw if env missing — the catch logs and continues, so a misconfigured env silently drops payment confirmation emails. | Important |
| 5 | `external_id` comes from `payload.payment_id || payload.order_id`; if both missing, `externalId` is `""` → booking lookup fails → 404. Acceptable. | — |

**Tests:** `webhook.test.ts` — 12 webhook tests + 2 CSV export tests, all passing. Mocks `verifyWebhook` so signature verification logic itself is covered by `payment.test.ts` (invalid signature, missing secret in prod). Good coverage.

---

## 7. Database & RLS (`supabase/schema.sql`, migrations 002/003)

**Tables:** services, leads, bookings, payments, newsletter_subscribers, consents, admin_users, availability_config, blocked_dates, page_visits.

**RLS:** enabled on all tables. Policies:
- `services`: public read where `active = true` (defense-in-depth; server uses service role anyway).
- `page_visits`: `for select using (false)` (no public read).
- All other tables: **no policies** — no public access at all. Accessed only via service-role server client or protected admin routes. This is secure-by-default but means the anon key cannot read/write anything (correct for this architecture).

**Migrations:**
- `002_payments.sql`: provider-agnostic payments table, `external_id` on bookings, RLS on payments.
- `003_idempotency.sql`: `idempotency_key` column + unique partial index on payments.

**Findings:**
| # | Issue | Priority |
|---|-------|----------|
| 1 | No unique constraint on `leads.email` — duplicate leads can be created on repeat submissions. | Desirable |
| 2 | `bookings.timezone` / `scheduled_at` still in schema but the simplified booking form no longer sets them — they'll be null. The success page / webhook email reference `booking.timezone` (will render "undefined"). | Important |
| 3 | `admin_users` table exists but no seed script creates an admin user (`scripts/seed.ts` seeds services only per summary). Admin login cannot work until an admin user is created. | Critical |
| 4 | RLS policies are minimal (only services + page_visits). Defense-in-depth: add explicit deny/all policies or keep "no policy = no access" (current approach is fine). | — |

---

## 8. Admin Area

Routes: `/admin/login`, `/admin/dashboard`, `/admin/bookings`, API `/api/admin/exports/bookings` (CSV export, session-guarded via `getSession`).

**Findings:**
| # | Issue | Priority |
|---|-------|----------|
| 1 | No admin user seeded — `/admin/login` cannot succeed until `scripts/seed.ts` (or manual SQL) creates a row in `admin_users` with a bcrypt hash. | Critical |
| 2 | Password hashing uses `bcryptjs` (dependency present). Login route not reviewed in this audit (Stage 1 = no changes). | — |
| 3 | CSV export is session-guarded (401 without session). Good. | — |

---

## 9. Accessibility & Performance

| Item | Finding | Priority |
|------|---------|----------|
| Skip-to-content link | Present (`#content`). | ✅ |
| `lang="en"` | On `<html>`. | ✅ |
| theme-color meta | `#0a0a0a`. | ✅ |
| Web fonts | `next/font/google` (self-hosted Inter + Cormorant Garamond). No Google Fonts external request. | ✅ |
| Focus styles | Not reviewed in detail — verify visible focus indicators on form inputs/buttons. | Desirable |
| Color contrast | OKLCH variable system (`--bg`, `--surface`, `--crimson`, `--gold`, `--hairline`). Not contrast-tested in this audit. | Desirable |
| Images | `/og.png` referenced in Open Graph; verify file exists and is optimized. | Desirable |
| Bundle | No bundle analysis run. `framer-motion` and `lucide-react` are present. | Desirable |

---

## 10. Crypto Payments Readiness (NOWPayments)

Provider is fully implemented and wired:

- `createPayment` calls `https://api.nowpayments.io/v1/payment` with `x-api-key`, returns `invoice_url`/`payment_url` as redirect URL.
- `verifyWebhook` verifies HMAC-SHA512 `x-ipn-signature`, maps statuses, returns idempotency key + amount.
- `getStatus` polls `GET /v1/payment/{id}`.
- `registry.ts` gates crypto behind `NOWPAYMENTS_API_KEY`; manual provider always available.
- Webhook route at `/api/payments/webhook?provider=crypto` with HMAC, idempotency, amount cross-check.
- Setup doc: `CRYPTO_PAYMENTS_SETUP.md` exists.

**To go live with crypto:**
1. Create NOWPayments merchant account, add IPN callback URL `https://<domain>/api/payments/webhook?provider=crypto`.
2. Set `NOWPAYMENTS_API_KEY`, `NOWPAYMENTS_IPN_SECRET`, `NOWPAYMENTS_PAY_CURRENCY` in Vercel.
3. Set `NEXT_PUBLIC_SITE_URL` to production domain.
4. Test with NOWPayments sandbox before enabling on mainnet.

---

## 11. Known Issues Summary (by priority)

### Critical
1. **No admin user seeded** — admin login cannot work; `scripts/seed.ts` does not create an `admin_users` row.
2. **Webhook default status maps unknown states to `paid`** — could credit a booking without payment. Change default to `cancelled` or reject unknown statuses.
3. **`SESSION_SECRET`, `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NOWPAYMENTS_API_KEY`, `NOWPAYMENTS_IPN_SECRET`, `TURNSTILE_SECRET_KEY`, `ADMIN_EMAIL`, `FROM_EMAIL`** must be set to real values in `.env` and Vercel before deploy.

### Important
4. **Rate limiting is in-memory** — bypassable on Vercel/serverless (distributed invocations). Replace with Upstash Redis or similar for production.
5. **Payment confirmation emails can be silently dropped** if `FROM_EMAIL`/`ADMIN_EMAIL` env missing (getters throw but are caught and logged; client still sees success).
6. **`booking.timezone` / `scheduled_at` null** — form no longer sets them; webhook success email references `booking.timezone` (renders "undefined").
7. **Run `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run test`, `npm audit`** before Stage 2.

### Desirable
8. CSP `'unsafe-inline'` on script/style — consider nonces/`strict-dynamic`.
9. `connect-src 'self' https:` — narrow to known origins.
10. Add CSRF double-submit token to booking form (defense-in-depth beyond Turnstile).
11. No unique constraint on `leads.email` (duplicate leads possible).
12. Success page shows hardcoded service name instead of booked service.
13. Turnstile widget invisible when site key unset — no user-visible degradation warning.
14. Accessibility: verify focus-visible indicators and color contrast.
15. Add Playwright e2e tests for booking flow.

---

## 12. Pre-Launch Checklist (for Stage 2 and beyond)

- [ ] Set all real env vars in `.env` (local) and Vercel (production).
- [ ] Verify `FROM_EMAIL` domain is verified in Resend.
- [ ] Run `supabase/schema.sql` + migrations `002`, `003` in Supabase SQL Editor.
- [ ] Create admin user via `scripts/seed.ts` (or manual SQL with bcrypt hash).
- [ ] Run `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run test`.
- [ ] Run `npm audit` and address any high/critical findings.
- [ ] Test NOWPayments in sandbox; then set `NOWPAYMENTS_API_KEY` / IPN secret.
- [ ] Configure Vercel env vars and redeploy.
- [ ] Smoke-test booking form end-to-end (submit → success page → admin email → client email).
- [ ] (Stage 2) Fix Critical items #1–3 above.

---

**End of Stage 1.** No code changes were made. Awaiting "продолжай" before Stage 2 (remediation).