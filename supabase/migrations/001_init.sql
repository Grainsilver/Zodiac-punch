-- Zodiac Punch prototype: initial schema
-- Run in Supabase SQL editor (or `supabase db push`).

create extension if not exists citext;

-- Lead categories and pipeline statuses as enums: the database rejects typos.
create type lead_category as enum ('waitlist', 'wholesale', 'event');
create type lead_status   as enum ('new', 'contacted', 'qualified', 'closed');

create table public.leads (
  id                uuid primary key default gen_random_uuid(),
  category          lead_category not null,
  full_name         text not null check (char_length(full_name) between 2 and 120),
  email             citext not null check (char_length(email) <= 254),
  state             char(2) not null,
  zodiac_sign       text check (zodiac_sign in (
                      'aries','taurus','gemini','cancer','leo','virgo','libra',
                      'scorpio','sagittarius','capricorn','aquarius','pisces')),
  company           text,
  message           text check (char_length(message) <= 2000),
  marketing_consent boolean not null default false,
  consent_at        timestamptz,
  source            text not null default 'website',
  status            lead_status not null default 'new',
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Duplicate prevention: one signup per email per category.
create unique index leads_email_category_key on public.leads (email, category);
-- Dashboard filters and sorting.
create index leads_created_at_idx on public.leads (created_at desc);
create index leads_category_status_idx on public.leads (category, status);
create index leads_state_idx on public.leads (state);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger leads_touch before update on public.leads
for each row execute function public.touch_updated_at();

-- Admin users (linked to Supabase Auth).
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  full_name  text,
  role       text not null default 'viewer' check (role in ('owner', 'admin', 'viewer')),
  created_at timestamptz not null default now()
);

-- Helper used by policies. security definer so it can read profiles under RLS.
create or replace function public.is_staff(min_role text default 'viewer') returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and case min_role
            when 'viewer' then p.role in ('viewer', 'admin', 'owner')
            when 'admin'  then p.role in ('admin', 'owner')
            else p.role = 'owner'
          end
  );
$$;

-- Row Level Security --------------------------------------------------------
-- The public website inserts through the server with the service role key,
-- which bypasses RLS. The anon key therefore gets NO access to leads at all.
alter table public.leads    enable row level security;
alter table public.profiles enable row level security;

create policy "staff can read leads"   on public.leads for select using (public.is_staff('viewer'));
create policy "admins can update leads" on public.leads for update using (public.is_staff('admin'));

create policy "users read own profile" on public.profiles for select using (id = auth.uid());

-- Aggregate stats for the dashboard and the public waitlist counter.
-- Exposes counts only, never personal data.
create or replace view public.lead_stats as
  select category, state, zodiac_sign, count(*)::int as total,
         count(*) filter (where created_at > now() - interval '7 days')::int as last_7_days
  from public.leads
  group by category, state, zodiac_sign;

revoke all on public.lead_stats from anon, authenticated;
