-- Migration 002: Replace Stripe fields with provider-agnostic payments model
-- Run this in your Supabase SQL editor AFTER supabase/schema.sql (migration 001).

-- Add new columns to bookings
alter table bookings
  add column if not exists external_id text,
  add column if not exists paid_at timestamptz;

-- Index for external_id lookups (webhook)
create index if not exists idx_bookings_external_id on bookings(external_id);
create index if not exists idx_bookings_provider_status on bookings(status, external_id);

-- Payments table (provider-agnostic)
create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings(id) on delete cascade,
  provider text not null, -- 'crypto' | 'manual'
  amount_cents integer not null,
  currency text not null default 'usd',
  status text not null default 'pending', -- pending, awaiting_payment, paid, cancelled, refunded
  external_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_booking_id on payments(booking_id);
create index if not exists idx_payments_external_id on payments(external_id);
create index if not exists idx_payments_status on payments(status);

-- Enable RLS on payments
alter table payments enable row level security;
drop policy if exists "Payments are not publicly readable" on payments;
create policy "Payments are not publicly readable" on payments
  for select using (false);

-- Migrate existing Stripe session id to external_id if present
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_name = 'bookings' and column_name = 'stripe_session_id'
  ) then
    update bookings
    set external_id = stripe_session_id
    where stripe_session_id is not null
      and external_id is null;
  end if;
end $$;

-- Note: keep stripe_session_id / stripe_payment_intent_id columns for backward
-- compatibility with existing data. They are no longer written to by the app.
-- A future migration can drop them once all legacy data is cleared.
