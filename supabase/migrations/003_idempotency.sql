-- Migration 003: Idempotency key for payment webhooks
-- Run this in your Supabase SQL editor AFTER supabase/migrations/002_payments.sql.
--
-- Adds an idempotency_key column to the payments table so that duplicate
-- webhook deliveries from the same provider (same external_id) are detected
-- and skipped, preventing double-processing of payments.

-- Add idempotency key column to payments
alter table payments
  add column if not exists idempotency_key text;

-- Unique index on idempotency key (nullable, so multiple NULLs are allowed)
create unique index if not exists idx_payments_idempotency_key
  on payments(idempotency_key)
  where idempotency_key is not null;

-- Comment for documentation
comment on column payments.idempotency_key is
  'Provider-supplied idempotency key (e.g. NOWPayments payment_id). Used to skip duplicate webhooks.';
