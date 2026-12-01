-- domonolator database schema
-- Run this in your Supabase project's SQL editor.
-- Then run the seed script (scripts/seed.ts) to populate demo data.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Services catalog (single source of truth; synced with src/config/services.ts)
create table services (
  id uuid primary key default uuid_generate_v4(),
  key text unique not null,
  name text not null,
  description text,
  price_cents integer not null default 0,
  duration_min integer not null default 30,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Leads: every captured contact (booking + newsletter)
create table leads (
  id uuid primary key default uuid_generate_v4(),
  email text not null,
  name text,
  phone text,
  source text not null default 'landing',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  ip_hash text,
  consent_given boolean not null default false,
  consent_at timestamptz,
  created_at timestamptz not null default now()
);

-- Bookings
create table bookings (
  id uuid primary key default uuid_generate_v4(),
  lead_id uuid not null references leads(id) on delete cascade,
  service_key text not null,
  price_cents integer not null,
  status text not null default 'pending', -- pending, paid, cancelled, refunded, completed
  scheduled_at timestamptz,
  timezone text,
  message text,
  external_id text unique,
  provider text,
  paid_at timestamptz,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Payments (provider-agnostic)
create table payments (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings(id) on delete cascade,
  provider text not null,
  amount_cents integer not null,
  currency text not null default 'usd',
  status text not null default 'pending',
  external_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- Newsletter subscribers
create table newsletter_subscribers (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  ip_hash text,
  consent_at timestamptz,
  subscribed boolean not null default true,
  created_at timestamptz not null default now()
);

-- Consent log (audit trail)
create table consents (
  id uuid primary key default uuid_generate_v4(),
  lead_id uuid not null references leads(id) on delete cascade,
  purpose text not null,
  granted boolean not null,
  ip_hash text,
  created_at timestamptz not null default now()
);

-- Admin users
create table admin_users (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  password_hash text not null,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

-- Availability configuration for the slot picker
create table availability_config (
  id uuid primary key default uuid_generate_v4(),
  weekday integer not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  slot_duration_min integer not null default 30,
  buffer_min integer not null default 15,
  active boolean not null default true,
  unique (weekday)
);

-- Blocked dates
create table blocked_dates (
  id uuid primary key default uuid_generate_v4(),
  date date unique not null,
  reason text,
  created_at timestamptz not null default now()
);

-- Indexes for common queries
create index idx_bookings_external_id on bookings(external_id);
create index idx_bookings_status on bookings(status);
create index idx_payments_booking_id on payments(booking_id);
create index idx_payments_external_id on payments(external_id);
create index idx_payments_status on payments(status);
create index idx_bookings_scheduled_at on bookings(scheduled_at);
create index idx_leads_email on leads(email);
create index idx_leads_created_at on leads(created_at desc);
create index idx_newsletter_email on newsletter_subscribers(email);

-- Row Level Security
alter table services enable row level security;
alter table leads enable row level security;
alter table bookings enable row level security;
alter table payments enable row level security;
alter table newsletter_subscribers enable row level security;
alter table consents enable row level security;
alter table admin_users enable row level security;
alter table availability_config enable row level security;
alter table blocked_dates enable row level security;

-- Public read access to active services (for the public site via service role key,
-- the app server bypasses RLS; these policies are defense-in-depth).
create policy "Services are publicly readable" on services
  for select using (active = true);

-- All other tables: no public access. Accessed only via the service-role server client
-- or protected admin API routes.

-- Seed: services
insert into services (key, name, description, price_cents, duration_min, sort_order) values
  ('consultation', 'Consultation', 'A focused one-on-one session to discuss your situation, your questions, and the path forward.', 7500, 30, 1),
  ('deep_reading', 'Deep Reading / Ritual Guidance', 'A longer working: reading, ritual planning, and personalised guidance for a specific working.', 18000, 60, 2),
  ('ongoing_guidance', 'Ongoing Guidance', 'Monthly support across multiple sessions. For committed workings that unfold over time.', 45000, 60, 3)
on conflict (key) do nothing;

-- Seed: availability (Mon-Fri 10-18, Sat 11-15, buffer 15min, NYC timezone)
insert into availability_config (weekday, start_time, end_time, slot_duration_min, buffer_min, active) values
  (1, '10:00', '18:00', 30, 15, true),
  (2, '10:00', '18:00', 30, 15, true),
  (3, '10:00', '18:00', 30, 15, true),
  (4, '10:00', '18:00', 30, 15, true),
  (5, '10:00', '17:00', 30, 15, true),
  (6, '11:00', '15:00', 30, 15, true),
  (0, '00:00', '00:00', 30, 15, false)
on conflict (weekday) do nothing;

-- Seed: blocked dates
insert into blocked_dates (date, reason) values
  ('2026-12-25', 'Closed'),
  ('2027-01-01', 'Closed')
on conflict (date) do nothing;

-- Page visits tracking
create table page_visits (
  id uuid primary key default uuid_generate_v4(),
  path text not null,
  referrer text,
  user_agent text,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index idx_page_visits_path on page_visits(path);
create index idx_page_visits_created_at on page_visits(created_at desc);

-- Row Level Security
alter table page_visits enable row level security;
create policy "Page visits are not publicly readable" on page_visits
  for select using (false);
