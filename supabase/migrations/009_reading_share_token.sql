-- Public share tokens for readings. When a user explicitly shares a
-- reading, we generate an unguessable token here. The token (not the
-- reading_id) is what appears in shareable URLs, so:
--   * Social media scrapers (Twitter/Facebook/Discord) can unfurl the
--     OG card without an auth session, because the OG route looks up
--     by share_token via the service-role client.
--   * Readings without share_token remain fully private (RLS unchanged).
--   * The user can revoke a share later by clearing the token.
alter table public.readings add column if not exists share_token text;

create unique index if not exists readings_share_token_idx
  on public.readings (share_token)
  where share_token is not null;
