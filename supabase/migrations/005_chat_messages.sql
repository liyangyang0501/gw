-- Free-form companion chat — separate from reading follow-ups.
--
-- `messages` (from 001) stores turns tied to a specific reading_id. That's
-- the "continuing-the-reading" flow. This table is for the `/chat` surface
-- where the user chats with a character outside the context of any one
-- spread. Rows are keyed by (user_id, character_id) so each character has
-- its own thread per user.
--
-- We deliberately store raw text only. No embeddings, no importance scores,
-- no memory distillation — that work is deferred to the native-app version
-- per the owner's decision.
--
-- Run this in the Supabase SQL Editor.

create table if not exists public.chat_messages (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  character_id  text not null references public.characters(id) default 'luna',
  role          text not null check (role in ('user', 'assistant')),
  content       text not null,
  created_at    timestamptz not null default now()
);

-- Thread retrieval pattern: "all messages for this user with this character,
-- oldest first". Index matches exactly.
create index if not exists chat_messages_thread_idx
  on public.chat_messages (user_id, character_id, created_at);

alter table public.chat_messages enable row level security;

drop policy if exists "chat_messages_select_own" on public.chat_messages;
create policy "chat_messages_select_own"
  on public.chat_messages for select
  using (auth.uid() = user_id);

drop policy if exists "chat_messages_insert_own" on public.chat_messages;
create policy "chat_messages_insert_own"
  on public.chat_messages for insert
  with check (auth.uid() = user_id);

drop policy if exists "chat_messages_delete_own" on public.chat_messages;
create policy "chat_messages_delete_own"
  on public.chat_messages for delete
  using (auth.uid() = user_id);
