-- CivicLens starter schema for Supabase PostgreSQL.
-- Apply in Supabase SQL Editor only after creating a project.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_language text not null default 'English'
    check (preferred_language in ('English','Sinhala','Tamil')),
  created_at timestamptz not null default now()
);

create table if not exists public.checklists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  service_slug text not null,
  item_states jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.service_sources (
  id uuid primary key default gen_random_uuid(),
  service_slug text not null,
  title text not null,
  url text not null,
  verified_at date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.checklists enable row level security;
alter table public.service_sources enable row level security;

create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users manage own checklists" on public.checklists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Anyone can read active official sources" on public.service_sources
  for select using (is_active = true);

insert into public.service_sources(service_slug,title,url,verified_at)
values
 ('passport','Department of Immigration – Passport requirements','https://www.immigration.gov.lk/pages_e.php?id=8',null),
 ('passport','Department of Immigration – Application forms','https://www.immigration.gov.lk/pages_e.php?id=24',null)
on conflict do nothing;
