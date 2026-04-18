-- Character system — Noctua is becoming a small cast of AI readers, not
-- a single voice. This migration introduces two tables:
--
-- 1. `characters` — lightweight metadata only (display name, tagline,
--    portrait URL, theme color, ordering). The prompt text stays in
--    git-tracked TS files in `lib/characters/` so voice changes land via
--    PRs, not runtime writes.
--
-- 2. `user_character_state` — per-user, per-character flags and
--    counters. Tracks which character the user currently has as their
--    primary, and accumulates `chat_count` + `last_interaction_at` so
--    the upcoming memory + proactive-push systems have something to
--    key off of.
--
-- Run this in the Supabase SQL Editor.

-- ── characters ─────────────────────────────────────────────────
create table if not exists public.characters (
  id              text primary key,                     -- "luna", "kai" — also used in code
  display_name_en text not null,
  display_name_zh text not null,
  tagline_en      text not null,                        -- one-liner bio shown on picker
  tagline_zh      text not null,
  portrait_url    text,                                 -- big portrait (AIGC, filled later)
  portrait_thumb_url text,                              -- square avatar for chat bubbles
  theme_color     text not null default '#f0a53a',      -- amber default
  is_active       boolean not null default true,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now()
);

create index if not exists characters_active_sort_idx
  on public.characters (is_active, sort_order);

-- Everyone (including anonymous visitors) reads the character catalog.
-- Writes are service-role only (manual, via migrations or admin panel).
alter table public.characters enable row level security;

drop policy if exists "characters_public_select" on public.characters;
create policy "characters_public_select"
  on public.characters for select
  using (is_active = true);

-- ── user_character_state ───────────────────────────────────────
create table if not exists public.user_character_state (
  user_id              uuid not null references auth.users(id) on delete cascade,
  character_id         text not null references public.characters(id),
  is_current           boolean not null default false,  -- one true per user, enforced below
  chat_count           int not null default 0,
  reading_count        int not null default 0,
  last_interaction_at  timestamptz,
  created_at           timestamptz not null default now(),
  primary key (user_id, character_id)
);

-- Only one "current" character per user. Partial unique index enforces
-- it at the DB level — application code can UPDATE is_current without
-- worrying about races.
create unique index if not exists user_character_state_one_current_idx
  on public.user_character_state (user_id)
  where is_current = true;

alter table public.user_character_state enable row level security;

drop policy if exists "user_char_state_select_own" on public.user_character_state;
create policy "user_char_state_select_own"
  on public.user_character_state for select
  using (auth.uid() = user_id);

drop policy if exists "user_char_state_insert_own" on public.user_character_state;
create policy "user_char_state_insert_own"
  on public.user_character_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "user_char_state_update_own" on public.user_character_state;
create policy "user_char_state_update_own"
  on public.user_character_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Backfill readings with the character that created them ─────
-- All historical readings were Luna. Keeps analytics coherent across
-- the transition.
alter table public.readings
  add column if not exists character_id text references public.characters(id);

-- We haven't seeded characters yet, so the FK would fail; defer the
-- default and backfill in the data-insert script below once Luna exists.

-- ── Seed Luna (metadata only) ──────────────────────────────────
-- Prompt text lives in lib/characters/luna.ts and is loaded at request
-- time by lib/characters/index.ts — DO NOT duplicate it here.
insert into public.characters (
  id, display_name_en, display_name_zh, tagline_en, tagline_zh,
  portrait_url, portrait_thumb_url, theme_color, is_active, sort_order
) values (
  'luna',
  'Luna',
  '露娜',
  'Reads slow. Listens well. Edinburgh bookshop owner by day.',
  '读得慢，听得认真。白天在爱丁堡开一家旧书店。',
  null,   -- portrait pending AIGC
  null,
  '#f0a53a',
  true,
  0
)
on conflict (id) do update set
  display_name_en = excluded.display_name_en,
  display_name_zh = excluded.display_name_zh,
  tagline_en      = excluded.tagline_en,
  tagline_zh      = excluded.tagline_zh,
  theme_color     = excluded.theme_color,
  is_active       = excluded.is_active,
  sort_order      = excluded.sort_order;

-- ── Seed Kai (placeholder — real prompt in Sprint 3) ───────────
-- 22-year-old sharp/direct male tarot reader. Keep inactive until Sprint 3
-- ships the real prompt + portrait, so he doesn't appear in the picker yet.
insert into public.characters (
  id, display_name_en, display_name_zh, tagline_en, tagline_zh,
  portrait_url, portrait_thumb_url, theme_color, is_active, sort_order
) values (
  'kai',
  'Kai',
  '凯',
  'Short on words. Sees through you in three.',
  '话不多，三句戳穿你。',
  null,
  null,
  '#b04e3e',  -- wine/rust red, contrast against Luna's amber
  false,      -- hidden until Sprint 3
  1
)
on conflict (id) do update set
  display_name_en = excluded.display_name_en,
  display_name_zh = excluded.display_name_zh,
  tagline_en      = excluded.tagline_en,
  tagline_zh      = excluded.tagline_zh,
  theme_color     = excluded.theme_color,
  sort_order      = excluded.sort_order;
-- NOTE: we don't overwrite is_active for kai on re-run; if someone has
-- flipped him on manually, keep it on.

-- ── Backfill historical readings to Luna ───────────────────────
update public.readings
  set character_id = 'luna'
  where character_id is null;

-- Now make it required going forward.
alter table public.readings
  alter column character_id set not null;
alter table public.readings
  alter column character_id set default 'luna';
