-- Pro tier waitlist. People who hit a quota wall (reading or chat) and
-- clicked "unlock" drop their email here. This is lead-gen for whenever
-- we actually ship paid — and a click-through-rate signal in the meantime.
--
-- `surface` tells us which wall drove the signup: "reading" means they
-- ran out of readings; "chat" means they ran out of chat turns.
--
-- Run this in the Supabase SQL Editor.

create table if not exists public.waitlist_pro (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  user_id     uuid references auth.users(id) on delete set null,
  surface     text not null check (surface in ('reading', 'chat')),
  created_at  timestamptz not null default now()
);

-- One email, one row. If someone hits the wall twice and re-submits,
-- treat it as idempotent rather than erroring out.
create unique index if not exists waitlist_pro_email_idx
  on public.waitlist_pro (lower(email));

alter table public.waitlist_pro enable row level security;

-- Authenticated users can insert their own row (including anonymous
-- users, since they're authenticated just without an email on file).
-- Service role bypasses RLS for admin queries / exports.
drop policy if exists "waitlist_pro_insert_own" on public.waitlist_pro;
create policy "waitlist_pro_insert_own"
  on public.waitlist_pro for insert
  with check (auth.uid() = user_id or user_id is null);

-- Nobody reads this table from the client. Service role only.
