-- Run AFTER the two earlier migrations (Supabase SQL editor, or `supabase db push`).
-- Adds a shared rate limiter used by admin sign-in, donations and the newsletter forms.

create table if not exists public.rate_limits (
  id bigint generated always as identity primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_limits_key_time_idx on public.rate_limits (key, created_at);

-- No policies: only the server (service role) can touch this table.
alter table public.rate_limits enable row level security;

-- Records one hit for p_key and returns false if p_key already has p_limit hits inside the window.
create or replace function public.hit_rate_limit(p_key text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  hits int;
begin
  -- Serialise concurrent calls for the same key so two requests cannot both slip under the limit.
  perform pg_advisory_xact_lock(hashtext(p_key));
  delete from public.rate_limits
    where key = p_key and created_at < now() - make_interval(secs => p_window_seconds);
  select count(*) into hits from public.rate_limits where key = p_key;
  if hits >= p_limit then
    return false;
  end if;
  insert into public.rate_limits (key) values (p_key);
  return true;
end;
$$;

revoke all on function public.hit_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, int, int) to service_role;

-- Housekeeping, called by the daily /api/health cron. The longest limiter window is 15 minutes,
-- so anything over an hour old is useless. With a daily run, IP-based rows never live past ~25h
-- (the privacy policy promises deletion within 48 hours).
create or replace function public.prune_rate_limits()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.rate_limits where created_at < now() - interval '1 hour';
$$;
revoke all on function public.prune_rate_limits() from public, anon, authenticated;
grant execute on function public.prune_rate_limits() to service_role;

-- ---------------------------------------------------------------------------------
-- Making someone an admin (run once per admin, after creating them in
-- Authentication -> Users -> Add user, with "Auto Confirm User" ticked):
--
--   update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'
--   where email = 'admin@example.org';
--
-- To remove access, run the same with '{"role":null}'. Users cannot edit app_metadata themselves.
-- ---------------------------------------------------------------------------------
