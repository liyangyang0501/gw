-- Noctua initial schema
-- Run this in the Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql/new
--
-- Safe to run multiple times — everything is `if not exists` or `create or replace`.

-- ── readings ────────────────────────────────────────────────────
-- One row per tarot reading. Covers anonymous and signed-in users identically:
-- `user_id` references auth.users (which is what supabase creates for both
-- anon and email-linked sessions).
create table if not exists public.readings (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  question    text not null,
  spread      jsonb not null,            -- array of 3 DrawnCard
  interpretation text,                   -- full opening reading text, null while streaming
  locale      text not null default 'en',
  status      text not null default 'pending' check (status in ('pending', 'complete', 'failed')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists readings_user_created_idx
  on public.readings (user_id, created_at desc);

-- ── messages ────────────────────────────────────────────────────
-- Follow-up conversation after the opening reading. Opening reading itself
-- lives in readings.interpretation — messages are strictly the back-and-forth
-- after that.
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  reading_id  uuid not null references public.readings(id) on delete cascade,
  role        text not null check (role in ('user', 'assistant')),
  content     text not null,
  created_at  timestamptz not null default now()
);

create index if not exists messages_reading_idx
  on public.messages (reading_id, created_at asc);

-- ── updated_at auto-update ──────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists readings_touch_updated_at on public.readings;
create trigger readings_touch_updated_at
  before update on public.readings
  for each row execute function public.touch_updated_at();

-- ── Row Level Security ─────────────────────────────────────────
-- Everyone can only touch their own rows, even anonymous users. When an
-- anonymous user later links their identity to an email, Supabase swaps
-- auth.uid() to the permanent uid and all historical rows follow them.

alter table public.readings enable row level security;
alter table public.messages enable row level security;

-- readings policies
drop policy if exists "readings_select_own" on public.readings;
create policy "readings_select_own"
  on public.readings for select
  using (auth.uid() = user_id);

drop policy if exists "readings_insert_own" on public.readings;
create policy "readings_insert_own"
  on public.readings for insert
  with check (auth.uid() = user_id);

drop policy if exists "readings_update_own" on public.readings;
create policy "readings_update_own"
  on public.readings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "readings_delete_own" on public.readings;
create policy "readings_delete_own"
  on public.readings for delete
  using (auth.uid() = user_id);

-- messages policies — a message is accessible iff its parent reading is
drop policy if exists "messages_select_own" on public.messages;
create policy "messages_select_own"
  on public.messages for select
  using (
    exists (
      select 1 from public.readings r
      where r.id = messages.reading_id
        and r.user_id = auth.uid()
    )
  );

drop policy if exists "messages_insert_own" on public.messages;
create policy "messages_insert_own"
  on public.messages for insert
  with check (
    exists (
      select 1 from public.readings r
      where r.id = messages.reading_id
        and r.user_id = auth.uid()
    )
  );

drop policy if exists "messages_delete_own" on public.messages;
create policy "messages_delete_own"
  on public.messages for delete
  using (
    exists (
      select 1 from public.readings r
      where r.id = messages.reading_id
        and r.user_id = auth.uid()
    )
  );
