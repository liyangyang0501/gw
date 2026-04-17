-- Push subscriptions — one row per browser/device that opted in.
-- A single user can have multiple rows (phone + laptop + work laptop).
-- The `endpoint` URL handed back by the browser is globally unique per
-- subscription, so it makes a natural unique key.
--
-- Run this in the Supabase SQL Editor.

create table if not exists public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  endpoint    text not null unique,
  -- Keys handed back by browser's PushSubscription.toJSON(), used by
  -- web-push to encrypt the payload for this subscription.
  p256dh      text not null,
  auth        text not null,
  -- Stored so the cron can send the right-language payload for each
  -- subscription without looking the user up.
  locale      text not null default 'en',
  -- User-agent string at subscribe time — purely for debugging dead
  -- endpoints later. Optional.
  user_agent  text,
  created_at  timestamptz not null default now()
);

create index if not exists push_subscriptions_user_idx
  on public.push_subscriptions (user_id);

-- ── Row Level Security ─────────────────────────────────────────
-- Users can see / create / delete only their own subscriptions.
-- Inserts are done from an authenticated browser session (anonymous
-- Supabase session is fine — everyone has one) so auth.uid() matches.
-- The cron fan-out runs with the service role, which bypasses RLS.

alter table public.push_subscriptions enable row level security;

drop policy if exists "push_subs_select_own" on public.push_subscriptions;
create policy "push_subs_select_own"
  on public.push_subscriptions for select
  using (auth.uid() = user_id);

drop policy if exists "push_subs_insert_own" on public.push_subscriptions;
create policy "push_subs_insert_own"
  on public.push_subscriptions for insert
  with check (auth.uid() = user_id);

drop policy if exists "push_subs_delete_own" on public.push_subscriptions;
create policy "push_subs_delete_own"
  on public.push_subscriptions for delete
  using (auth.uid() = user_id);
