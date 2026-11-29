# domonolator

Dark, atmospheric, premium booking site for an occult practitioner
(demonolatry & ritual work). Built with Next.js 15 (App Router), TypeScript,
Tailwind CSS, Supabase (PostgreSQL), Stripe Checkout, and Resend.

Designed mobile-first (390px) for TikTok traffic. Turn a viewer into a paying
client in as few taps as possible, and capture every lead's contact data safely.

## Stack

- Next.js 15 App Router + TypeScript + Tailwind CSS
- Supabase (PostgreSQL + RSL) — database
- Stripe Checkout — payments (never touches card data)
- Resend — transactional email
- Zod + React Hook Form — forms & validation
- Cloudflare Turnstile + honeypot + rate limiting — bot protection
- Jose (JWT) + httpOnly cookies — admin sessions
- Vitest — unit tests; Playwright — e2e
- Deploy: Vercel

## Folder structure

```
src/
  app/              # App Router pages & route handlers
  actions/          # Server actions (booking, newsletter, admin)
  components/       # UI primitives + landing sections + booking form
  config/           # services.ts, availability.ts, site.ts (editable config)
  data/             # testimonials.json driver
  lib/              # supabase, stripe, resend, validation, auth, rate-limit
  types/
scripts/seed.ts     # Demo data seed
supabase/schema.sql # PostgreSQL schema (run in Supabase SQL editor)
```

## Prerequisites

- Node.js 20+
- A Supabase project
- A Stripe account (test mode first)
- A Resend account (verified sender domain)
- A Vercel account (for deployment)

## 1. Local setup

```bash
# 1. Install dependencies
npm install

# 2. Copy the env example and fill it in
cp .env.example .env.local
# Edit .env.local with your Supabase, Stripe, Resend, Turnstile keys.

# 3. Set up the database
#   - Create a Supabase project at https://supabase.com
#   - Open the SQL editor and run: supabase/schema.sql
#   - Copy NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and
#     SUPABASE_SERVICE_ROLE_KEY into .env.local

# 4. Seed demo data (optional)
#   - Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then:
npm run seed
#   - Demo admin: admin@example.com / admin123  (CHANGE THIS before launch)

# 5. Run locally
npm run dev
# Open http://localhost:3000
```

## 2. Stripe (test mode first)

1. In the Stripe Dashboard (test mode), get your **Secret key** and **Publishable key**
   → add `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` to `.env.local`.
2. Add a webhook endpoint:
   - Endpoint URL: `https://your-domain.com/api/stripe/webhook`
   - Events to send: `checkout.session.completed`
   - Copy the **Signing secret** (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`.
3. Test with Stripe test card numbers (e.g. `4242 4242 4242 4242`).
4. When ready for real payments, switch to live keys and re-create the webhook in live mode.

## 3. Resend (transactional email)

1. Create an API key at https://resend.com/api-keys → `RESEND_API_KEY`.
2. Verify a sender domain (e.g. `mail.your-domain.com`) and set `FROM_EMAIL`
   to an address on that domain (e.g. `hello@mail.your-domain.com`).
3. Set `ADMIN_EMAIL` to where you want booking notifications sent.

## 4. Cloudflare Turnstile (bot protection)

1. Create a Turnstile site at https://dash.cloudflare.com → Turnstile.
2. Add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
3. If you don't have keys yet, leave them unset — in development the widget
   allows submissions with a warning. In production, always set them.

## 5. Admin dashboard

- URL: `/admin/login`
- Demo credentials (from seed): `admin@example.com` / `admin123` — **change the
  password immediately after first login**.
- The dashboard lists leads & bookings, lets you change booking status, add
  private admin notes, and export bookings to CSV.
- Sessions use an encrypted, httpOnly cookie (`SESSION_SECRET` — generate with
  `openssl rand -base64 32`).

## 6. Deploy on Vercel

1. Push this repo to GitHub.
2. Import the project in Vercel (framework preset: Next.js).
3. Add all environment variables from `.env.example` (production values).
4. Deploy. Set up your custom domain in Vercel → Domains.
5. Re-create the Stripe webhook endpoint pointing at your production URL
   (`https://your-domain.com/api/stripe/webhook`) and use the live-mode
   webhook secret.

## 7. Checklist — fill in before launch

- [ ] Brand name — replace `[BRAND NAME]` in `src/config/site.ts`, components, and legal pages.
- [ ] Bio / about text — replace placeholder in `src/components/sections/about.tsx`.
- [ ] Prices, durations, and service descriptions — edit `src/config/services.ts` (single source of truth) and re-run `supabase/schema.sql` seed or update the `services` table.
- [ ] Availability days/hours — edit `src/config/availability.ts`.
- [ ] Legal texts — replace placeholders in `/privacy`, `/terms`, `/disclaimer`.
- [ ] Social links — edit `src/config/site.ts` (Instagram, TikTok, Discord URLs).
- [ ] From email + admin email — set `FROM_EMAIL` / `ADMIN_EMAIL` in `.env`.
- [ ] Stripe test keys → live keys; re-create webhook in live mode.
- [ ] Turnstile keys (production).
- [ ] Cookie consent + analytics only after consent (Plausible/GA4/TikTok Pixel).
- [ ] **Legal review** — the privacy policy, terms, and disclaimer are placeholder
  drafts. Have a qualified attorney review them before launch. They include
  CCPA-style rights (access/deletion) and a spiritual/entertainment disclaimer.
- [ ] Test the full booking flow in Stripe test mode, then in live mode with a
  real (small) payment.

## 8. Assumptions

1. **Database:** Supabase (PostgreSQL) via the service-role key on the server.
   If you prefer Prisma + another Postgres host, the data layer can be swapped.
2. **Email:** Resend. Nodemailer can be substituted in `src/lib/resend.ts`.
3. **Payments:** Stripe test mode first; live keys for production.
4. **Admin auth:** email + password (bcrypt). A magic-link-only flow can replace
   it by editing `src/actions/admin.ts` and `src/lib/auth.ts`.
5. **Timezone:** captured from the browser (`Intl.DateTimeFormat`) and stored as
   an IANA string.
6. **Currency:** USD; audience is USA-based.
7. **Telegram notifications:** optional — only wired when
   `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` are set.
8. **No calendar integration** (Google Calendar / Calendly); slots are driven by
   `src/config/availability.ts` plus server-side double-booking prevention.
9. **Legal texts are drafts** — not reviewed by counsel. Do not use in
   production without an attorney's review.
10. **Rate limiting** is in-memory (fine for dev / single instance). On Vercel
    serverless, swap `src/lib/rate-limit.ts` for Upstash Redis for cross-instance
    limits.

## 9. Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start local dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit tests |
| `npx playwright test` | Run Playwright e2e tests |
| `npm run seed` | Seed demo data into Supabase |

## 10. Security & privacy highlights

- Honeypot + Turnstile + rate limit on every form.
- Server-side Zod validation; parameterized queries via Supabase.
- Card data never touches this server (Stripe Checkout).
- IP addresses stored only as SHA-256 hashes.
- Consent timestamp + IP hash logged per signup.
- `httpOnly`, `Secure`, `SameSite` session cookie for admin.
- Security headers (CSP-ready, HSTS, X-Frame-Options) configurable in `next.config.ts`.
- Analytics/pixels load only after cookie consent.
- Working "delete my data" flow: email `ADMIN_EMAIL` to request deletion.
