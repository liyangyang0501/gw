-- Per-user daily LLM usage counter. One row per (user, UTC date).
-- Written by the service role from server routes; read by the user's own
-- browser client so the UI can show how much they've used today.
--
-- Resets implicitly at UTC midnight (we just compare against today's
-- row, and create a fresh one if it doesn't exist yet).
--
-- Run this in the Supabase SQL Editor.

create table if not exists public.usage_daily (
  user_id            uuid not null references auth.users(id) on delete cascade,
  date               date not null default (now() at time zone 'utc')::date,
  prompt_tokens      int  not null default 0,
  completion_tokens  int  not null default 0,
  updated_at         timestamptz not null default now(),
  primary key (user_id, date)
);

create index if not exists usage_daily_date_idx
  on public.usage_daily (date);

alter table public.usage_daily enable row level security;

-- Users read their own usage (for optional UI). Writes are service-role only.
drop policy if exists "usage_daily_select_own" on public.usage_daily;
create policy "usage_daily_select_own"
  on public.usage_daily for select
  using (auth.uid() = user_id);
