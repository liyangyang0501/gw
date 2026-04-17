-- Daily card table — one row per calendar day, seeded by the Vercel Cron
-- that calls /api/cron/daily. The page at /daily reads this; if no row
-- exists for today the page falls back to a deterministic card with no
-- AI interpretation.
--
-- Run this in the Supabase SQL Editor:
--   https://supabase.com/dashboard/project/_/sql/new
-- Safe to run multiple times.

create table if not exists public.daily_cards (
  -- Date in UTC. `date` type = no time component. One row per day.
  date        date primary key,
  card_id     text not null,
  reversed    boolean not null default false,
  -- Interpretations are written once and never edited — no updated_at.
  interp_en   text not null,
  interp_zh   text not null,
  created_at  timestamptz not null default now()
);

create index if not exists daily_cards_created_idx
  on public.daily_cards (created_at desc);

-- ── Row Level Security ─────────────────────────────────────────
-- Everyone (including anonymous / unauthenticated visitors) should be
-- able to read the daily card. Only the service role (Vercel Cron
-- running with the service-role key) can insert or update.

alter table public.daily_cards enable row level security;

drop policy if exists "daily_cards_public_select" on public.daily_cards;
create policy "daily_cards_public_select"
  on public.daily_cards for select
  using (true);

-- No insert/update/delete policies — default-deny for the anon role.
-- The cron job uses the service-role key which bypasses RLS entirely,
-- so it doesn't need an explicit policy.
