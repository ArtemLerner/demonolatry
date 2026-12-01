# Crypto Payments Setup Guide (NOWPayments)

This site accepts crypto payments via [NOWPayments](https://nowpayments.io),
which works in Ukraine and many countries where Stripe is unavailable.

## 1. Prerequisites

Create a merchant account at https://nowpayments.io and obtain:

| Setting | Where to find it | Env variable |
|---|---|---|
| API Key | Merchant Panel → API Keys | `NOWPAYMENTS_API_KEY` |
| IPN Secret | Merchant Panel → IPN Callback URL settings | `NOWPAYMENTS_IPN_SECRET` |
| Pay Currency | Your preferred payout crypto (e.g. USDT, BTC) | `NOWPAYMENTS_PAY_CURRENCY` |

Add all three to `.env` (and to your hosting provider's environment variables, e.g. Vercel).

## 2. Required Environment Variables

Add these to `.env` (never commit this file — it's in `.gitignore`):

```env
# Crypto payments (NOWPayments)
NOWPAYMENTS_API_KEY=your-live-api-key
NOWPAYMENTS_IPN_SECRET=your-ipn-webhook-secret
NOWPAYMENTS_PAY_CURRENCY=usdt
```

Also ensure these are set (already in `.env.example`):

```env
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

## 3. Configure the IPN Webhook URL

In your NOWPayments merchant panel:

1. Go to **IPN Callback URL** settings.
2. Set the callback URL to:

   ```
   https://your-domain.com/api/payments/webhook?provider=crypto
   ```

3. Set the **IPN Secret** to the same value as `NOWPAYMENTS_IPN_SECRET`.
4. Enable IPN for payment status changes (`finished`, `failed`, `refunded`).

NOWPayments will POST to this URL whenever a payment status changes. The endpoint
verifies the `x-ipn-signature` HMAC-SHA512 header using your IPN secret before
processing anything.

## 4. Database Setup

Run the schema and migrations in your Supabase SQL Editor, in order:

1. `supabase/schema.sql` — core tables, RLS, seed services
2. `supabase/migrations/002_payments.sql` — provider-agnostic payments model
3. `supabase/migrations/003_idempotency.sql` — idempotency key for webhooks

Then seed an admin user:

```bash
npm run seed
```

This creates `admin@example.com` / `admin123` (change the password after first login).

## 5. How the Flow Works

1. Client selects **"Crypto (USDT / BTC)"** on the booking form and submits.
2. The server creates a NOWPayments payment invoice and redirects the client to
   the invoice URL to pay in crypto.
3. When the client pays, NOWPayments sends an IPN webhook to
   `/api/payments/webhook?provider=crypto`.
4. The webhook verifies the signature, checks the amount matches the booking
   price, and (if idempotent) updates the booking to `paid`.
5. Client and admin receive confirmation emails.

## 6. Security Properties

| Threat | Mitigation |
|---|---|
| Webhook forgery | HMAC-SHA512 signature verified on every IPN |
| Replay / duplicate webhook | Idempotency key stored; duplicate `external_id` skipped |
| Amount tampering | Paid amount cross-checked against booking price (±1¢ tolerance) |
| Rate abuse | IP-based rate limiting (60 webhooks/min) |
| No secrets in logs | Only safe summaries logged; never full bodies or keys |
| RLS bypass | Payments table: `for select using (false)` — server role only |

## 7. Testing (Sandbox)

NOWPayments has a sandbox/test mode. To test without real crypto:

1. Enable sandbox mode in your NOWPayments merchant panel.
2. Use the sandbox API key and IPN secret.
3. The webhook URL stays the same; NOWPayments will send test IPNs.
4. Verify a booking transitions from `awaiting_payment` → `paid`.

## 8. Manual Payments (Fallback)

If crypto is not configured (`NOWPAYMENTS_API_KEY` not set), the booking form only
offers **"Bank / Payoneer"** (manual). Admin receives a notification email and
confirms the booking manually in `/admin/bookings`.

Configure optional manual payment details in `.env`:

```env
MANUAL_PAYONEER_LINK=https://www.payoneer.com/request/...
MANUAL_BANK_DETAILS=Bank name, IBAN, SWIFT/BIC, account holder…
MANUAL_PAYMENT_INSTRUCTIONS=Thank you for your booking {{bookingId}}.\nPlease pay {{price}} USD for {{service}}.\nPayoneer: {{payoneerLink}}\nBank: {{bankDetails}}
```

## 9. Checklist Before Going Live

- [ ] `NOWPAYMENTS_API_KEY` set in `.env` and hosting platform
- [ ] `NOWPAYMENTS_IPN_SECRET` set in `.env` and hosting platform
- [ ] `NEXT_PUBLIC_SITE_URL` uses your real domain (not localhost)
- [ ] IPN webhook URL configured in NOWPayments panel
- [ ] Schema + migrations run in Supabase
- [ ] Admin user seeded and login tested
- [ ] Test payment completed end-to-end in sandbox mode
- [ ] `SESSION_SECRET` set (strong random value)
- [ ] `RESEND_API_KEY` set and sender domain verified
- [ ] `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set
