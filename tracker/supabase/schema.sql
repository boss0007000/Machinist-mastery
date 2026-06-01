-- Machinist Mastery Tracker Supabase schema
-- Run this in the Supabase SQL editor for your project

create table if not exists public.tracker_state (
  user_id text primary key,
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists tracker_state_updated_at_idx on public.tracker_state (updated_at desc);

create table if not exists public.user_passkeys (
  credential_id text primary key,
  user_id text not null,
  public_key text not null,
  counter bigint not null default 0,
  transports text[] null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_passkeys_user_id_idx on public.user_passkeys (user_id);
create index if not exists user_passkeys_updated_at_idx on public.user_passkeys (updated_at desc);

alter table public.tracker_state enable row level security;
alter table public.user_passkeys enable row level security;

-- Policies are intentionally strict for single-owner access when using Supabase Auth.
-- Keep service-role access server-side only.
create policy if not exists "tracker_state_owner_select"
  on public.tracker_state
  for select
  using (auth.uid()::text = user_id);

create policy if not exists "tracker_state_owner_upsert"
  on public.tracker_state
  for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

create policy if not exists "user_passkeys_owner_select"
  on public.user_passkeys
  for select
  using (auth.uid()::text = user_id);

create policy if not exists "user_passkeys_owner_upsert"
  on public.user_passkeys
  for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);
