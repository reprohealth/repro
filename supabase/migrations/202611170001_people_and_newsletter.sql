-- Run AFTER 202609080001_initial_schema.sql (Supabase SQL editor, or `supabase db push`).

-- ---------------------------------------------------------------
-- Our People: founder, board, team, advisors. Managed from /admin.
-- ---------------------------------------------------------------
create type public.person_group as enum ('founder', 'board', 'team', 'advisor');

create table public.people (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  role text not null check (char_length(role) between 2 and 120),
  person_group public.person_group not null default 'board',
  bio text,
  photo_url text,
  linkedin_url text,
  sort_order integer not null default 100,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index people_listing_idx on public.people (is_published, person_group, sort_order);

alter table public.people enable row level security;
-- Published profiles are public information. Writes go through the server (service role).
create policy "Published people are readable" on public.people
  for select using (is_published);

-- Seed the founder so the page is never empty. Edit it from /admin -> People.
insert into public.people (full_name, role, person_group, bio, sort_order)
values (
  'Founder Name',
  'Founder & Executive Director',
  'founder',
  'Driven by a deep personal conviction that no couple should be denied the chance at parenthood because of financial barriers, our founder established Repro Health & Wellness Center to bridge the gap between quality fertility care and the families who need it most.',
  0
);

-- Public bucket for portraits (Supabase free plan includes 1 GB of storage).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('people', 'people', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------
-- Newsletter: track where a subscriber came from; public archive.
-- ---------------------------------------------------------------
alter table public.newsletter_subscribers add column if not exists source text;
alter table public.newsletter_campaigns add column if not exists is_public boolean not null default true;
alter table public.newsletter_campaigns add column if not exists preview_text text;
