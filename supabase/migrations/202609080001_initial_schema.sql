-- Run in the Supabase SQL editor or with the Supabase CLI.
-- PostgreSQL replacement for backend/db/schema.sql.
create extension if not exists pgcrypto;

create type public.donation_status as enum ('pending', 'success', 'failed', 'abandoned');
create type public.campaign_status as enum ('draft', 'sending', 'sent', 'failed');
create type public.delivery_status as enum ('sent', 'failed');

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) >= 2),
  email text not null,
  phone text,
  message text not null check (char_length(message) >= 10),
  newsletter_consent boolean not null default false,
  ip_address inet,
  created_at timestamptz not null default now()
);
create index contacts_email_idx on public.contacts (email);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  is_active boolean not null default true,
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);
create index newsletter_subscribers_active_idx on public.newsletter_subscribers (is_active);

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_name text,
  donor_email text,
  amount_kobo bigint not null check (amount_kobo > 0),
  currency text not null default 'NGN',
  paystack_reference text not null unique,
  paystack_access_code text,
  payment_purpose text not null default 'General Fund',
  status public.donation_status not null default 'pending',
  metadata jsonb,
  created_at timestamptz not null default now(),
  verified_at timestamptz
);
create index donations_status_idx on public.donations (status);
create index donations_email_idx on public.donations (donor_email);

create table public.newsletter_campaigns (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  body_html text not null,
  sent_by text not null default 'admin',
  total_sent integer not null default 0,
  total_failed integer not null default 0,
  status public.campaign_status not null default 'draft',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create table public.newsletter_logs (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.newsletter_campaigns(id) on delete cascade,
  subscriber_email text not null,
  status public.delivery_status not null default 'sent',
  error_message text,
  sent_at timestamptz not null default now()
);
create index newsletter_logs_campaign_idx on public.newsletter_logs (campaign_id);

-- The browser has no direct access to sensitive donor, contact, or subscriber data.
-- Server-side route handlers use the service-role key and bypass these policies.
alter table public.contacts enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.donations enable row level security;
alter table public.newsletter_campaigns enable row level security;
alter table public.newsletter_logs enable row level security;
