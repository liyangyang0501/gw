# Noctua — Project Snapshot

> Read this first if you're picking up the project cold.
> Last updated: **2026-04-19** (companion-v1 shipped — chat surface + quota + Pro waitlist, art direction decided)
> Related docs in `/opc/`: `tarot-ai-prd.md` (product vision), `noctua-dev-plan.md` (4-week build plan with progress marks), `.impeccable.md` (design context), `FINAL-PRD.md` / `FINAL-TECH-DOC.md` (original planning).

---

## 1. What Noctua is (in 60 seconds)

An AI tarot reader **plus night-time companion**, aimed at "questions that keep you up at night". Mobile-first PWA, not a native app (yet). Two connected surfaces:

**Reading** (`/reading/new`):
1. User types a question in their own words (no template).
2. Three Major Arcana cards drawn (past / present / future, 30% chance reversed).
3. **Luna** — the tarot reader persona — streams back a 180-260-word letter-style interpretation ending with "Tonight's nudge: [one small concrete action]". No prediction, no oracle-speak; she reads like "a friend five years older who's seen some things, not a therapist, not a mystic".
4. After the reading: a "**和露娜继续聊 →**" CTA hands off into chat.

**Chat** (`/chat`):
1. Gated: user must have completed at least one reading with Luna.
2. Empty thread stays empty — Luna waits for the user to open. No AI opening line.
3. Every message the user sends, the server pulls the most recent completed reading and prepends it as a "bridge" system message — so Luna remembers the spread + her interpretation without any client plumbing. Header reframes as "just did together" vs "last reading X ago" based on gap.
4. `chat` mode prompt is separate from `reading` mode: short iMessage-paced replies (40-100 chars typical), engagement-aware (long reply → match; 3 shorts in a row → back off).

Brand direction = "after dark / quiet study". Dark ink background, amber accents, serif editorial typography (Redaction for display, Alegreya for body, LXGW WenKai for Chinese handwriting). Everything feels like a letter slid under a door at dusk, not a chatbot.

Primary markets: **overseas, bilingual** (English + Simplified Chinese) from day one. Luna has a fully separate Chinese system prompt so her ZH voice isn't translation-speak. China-mainland is explicitly out of scope (no WeChat OAuth, no ICP filing, no Alipay/WeChat Pay).

**Monetization (soft paywall, live)**: 3 readings + 30 chat turns per user per day. Hitting either wall shows a modal that captures emails for the **Noctua Pro** waitlist — lead-gen for when paid actually ships. Click-through on the unlock button is a willingness-to-pay signal logged to PostHog.

**Character-as-skin (future direction)**: Luna is the only active reader today. Second reader **Kai** (22-year-old sharp/direct male) is seeded in the DB but marked inactive. When Kai ships, he gets his own card deck illustrations, his own page palette, his own voice prompts — like an LoL skin switching the whole visual world, not just a different name on the same chrome.

---

## 2. Live URLs & accounts

| Thing | Where |
| --- | --- |
| Production | **https://mynoctua.com** (deployed on Vercel) |
| GitHub | **https://github.com/ZhangHaoQ/noctua** (owner: `ZhangHaoQ`) |
| Supabase project | `xrpkxcbhsbcxysielnrc` — https://supabase.com/dashboard/project/xrpkxcbhsbcxysielnrc |
| PostHog project | project key `phc_sWaTYRQsyYeJ8aGaRB4CBLgoTuDtzXcuJi7PnsbGhtYn` (US cloud) |
| LLM provider | LiteLLM proxy at `https://litellm.westlake.ink`, model `minimax-m2.7` (ever-rotating; see `LITELLM_MODEL` env) |
| Domain | `mynoctua.com` (bought because `noctua.app / .ai / .cc / .chat` all taken) |

Owner operates from the user account `@ZhangHaoQ`. Vercel + Supabase + PostHog + LiteLLM + Porkbun domain are all tied to the owner's GitHub/email identities.

---

## 3. Tech stack

- **Framework**: Next.js 16.2.4 (**App Router + Turbopack**). Important: Next 16 has breaking changes from your training data — see `AGENTS.md` in the repo root. `middleware.ts` is **renamed to `proxy.ts`** (proxy function export), and we use App Router file conventions (`metadata`, `opengraph-image.tsx`, `manifest.ts`, `robots.ts`, `sitemap.ts`, `not-found.tsx`, `error.tsx`).
- **React**: 19.2
- **TypeScript**: strict, 5.9+
- **Styling**: Tailwind v4 via `@import "tailwindcss"` in `globals.css`. Custom classes for `.letter-body` / `.legal-doc` / `.btn-ink` etc.
- **DB + Auth**: Supabase (Postgres, RLS, anonymous sign-in + magic-link upgrade)
- **LLM**: OpenAI SDK pointed at LiteLLM proxy (streaming completions)
- **Analytics**: `posthog-js` client SDK, custom typed EventMap (`lib/analytics.ts`)
- **Web Push**: `web-push` server side, VAPID + service worker
- **Images/OG**: `next/og` (Satori) — tarot card art, share cards, OG preview
- **Fonts**: Google Fonts + LXGW WenKai CDN in UI; local TTF subsets in `public/fonts/share/` for Satori (Satori doesn't accept WOFF2)
- **Animations**: `motion` (formerly Framer Motion)
- **Package manager**: pnpm. Repo has its own `package.json` + `pnpm-lock.yaml` under `noctua/` (NOT the parent `/opc` directory)

---

## 4. Feature status (what's in production right now)

Tracked against `noctua-dev-plan.md`. Everything below is **shipped to `main` and live on mynoctua.com**.

### ✅ Core reading flow
- **Landing page** `/`: hero card (idle-float animation, amplitude 22px / 4.5s), slogan "三张牌。一个问题。就现在。" (imperative final beat — earlier versions had flat "天黑以后" which read as machine-translated), Luna's first-person letter merged directly under the hero (the separate "露娜写的几句" section was removed in 2026-04-19 copy pass — one voice, one place), today's-card teaser linking to `/daily`, final CTA "问问露娜" → `/chat`. All copy bilingual; Chinese went through multiple iterations to kill translation-speak and anti-oracle performance.
- **Reading compose** `/reading/new`: question textarea + example chips. 3-phase transition: shuffle (1.6s) → reveal (staggered flips over ~3s) → reading (stream in). Top of compose shows the daily quota counter ("今晚 · 剩 X/3"); at X=1 the counter swaps to an amber "最后一次。认真想想你要问什么。" nudge.
- **Luna streaming** via `/api/reading`: anonymous-first auth-gated, bilingual system prompt. `max_tokens: 800`. Waiting state shows three breathing amber dots + Hearthstone-style rotating flavor text (7 variants per locale). Opening reading ends with a clean CTA row: **和露娜继续聊** (→ `/chat`) + share + 就到这儿.
- **Retell**: if user switches language mid-reading or after, a "let Luna retell in [new language]" button appears and overwrites the opening without changing the cards.
- **Handwriting-letter styling**: LXGW WenKai for Chinese body, Alegreya italic for English. Ma Shan Zheng drop caps in Chinese, Redaction in English.

### ✅ Free-form chat (`/chat`) — companion-v1
- **Gate**: user must have completed at least one reading with the character first; otherwise a gate screen shows "Luna hasn't read for you yet" with a CTA to `/reading/new`.
- **No opening line**: empty thread stays empty. Luna waits for the user to write something first — we tried server-generated openings twice (Path 1 "刚做完占卜" + Path 2 "隔了一段时间"), but Minimax kept opening with reunion phrases ("回来了") even under hard negative prompts. Dropping the opening entirely was simpler and better.
- **Bridge context on every reply**: `/api/chat/free` pulls the user's most recent completed reading (question + full spread + interpretation text) and prepends it as a system message under the character prompt. Time-aware: header says "刚刚一起做过" if <10 min, "大概 X 前" otherwise. Bridge includes a literal "3 张牌（不是 2 张，不是 4 张）" guardrail because Minimax hallucinated card counts under the original wording.
- **Persistence**: `chat_messages` table (RLS own-rows). History loaded on mount; every user/assistant turn persisted. LLM context trimmed to last 40 turns (thread grows unbounded in DB, but we bound what we ship to the model).
- **UI**: bubble-both-sides (amber for user, paper tint + line border for Luna), window-scroll + sticky composer (inner overflow needs a height-locked parent, which the layout doesn't give us), three-dot typing indicator (no flavor-text cycling — that's reserved for the reading surface), small "清空" link next to send (gated on non-empty history, window.confirm).

### ✅ Character registry
- **Pattern swap (Sprint 1, 2026-04-18)**: replaced the single-persona `lib/luna-prompt.ts` + `lib/daily-prompt.ts` files with a registry in `lib/characters/`. Each character has `{ id, personaDoc, prompts: Record<PromptMode, Record<Locale, string>>, nameFor(locale) }`. `PromptMode` = `"reading" | "followup" | "chat" | "daily"`. `systemPromptFor(characterId, mode, locale)` picks the right cell.
- **DB** (migration 004): `characters` (id, display names, taglines, portrait URLs, theme color, is_active, sort_order) + `user_character_state` (per-user per-character flags + counters). `readings.character_id` added with a `DEFAULT 'luna'` backfill so historical rows stay coherent.
- **Luna** is active, fully prompted in EN + ZH for all four modes. **Kai** is seeded with placeholder prompts and `is_active=false` — he won't show up anywhere until Sprint 3 fills him in.
- **Legacy `/api/chat` route** (reading-followup, separate from `/api/chat/free`) was deleted in 2026-04-19 — the reading page hasn't used it since the Sprint 2 refactor stripped the in-page followup UI.

### ✅ Per-user daily quota + Pro waitlist (soft paywall)
- **Two user-facing ceilings**: 3 readings/day, 30 chat user-turns/day, per `(user, character, UTC date)`. Constants in `lib/db/quota.ts`.
- **Invisible cost backstop**: `usage_daily` table (migration 006) tracks real LLM tokens per user per day. Default 30 000/day — never shown to users. Normal usage hits the turn/reading cap first; the token cap only catches abuse (spamming 2000-char messages). Token counts come from the LLM's `stream_options.include_usage` when available, with a char-length fallback.
- **Counts come from source tables** (`readings`, `chat_messages`) — no separate counter to drift. Fail-closed on DB error (treat as at-limit) so a hiccup doesn't hand out free attempts.
- **Server enforces** `hasReadingQuota` / `hasChatQuota` before the LLM call; all 429s return the body string `"quota-exceeded"` so the UI can treat turn-wall and token-wall identically.
- **UI**: reading and chat pages show "今晚 · 剩 X/3" / "今晚 · X/30" counters above the input. Hitting a wall pops `<QuotaModal>` — a three-stage modal:
  1. Wall message: *"今晚的三次读完了。 / 今晚聊到这儿了。"* + two buttons: 明天再来 / 先解锁 →
  2. Waitlist email capture: *"Noctua Pro 快上线了。留个邮箱，上线通知你，第一个月 50% off。"*
  3. Submitted confirmation.
- **Emails land in `waitlist_pro`** (migration 007) with the surface tag (`reading` / `chat`) so we can see which wall drove signup. Unique index on lower(email); re-submissions are idempotent.
- **Why soft paywall, not real paywall**: no Stripe integration yet. Payment infra is 1-2 weeks of work we shouldn't front-load before we have signal. Clicks on "先解锁" + email submissions are free willingness-to-pay research; they become the first cohort of paid users when Pro actually ships.

### ✅ Auth hardening (2026-04-19)
- **Stale session fix**: if the browser tab sat idle past access_token expiry (default 1h) AND Supabase's auto-refresh timer missed the wake-up, every API call started 401'ing silently while the UI trusted whatever was in cookies/storage. Symptom: `/chat` permanently showing the gate screen even though readings existed, because `hasCompletedReading` 401'd and fell through to `return false`.
- Fix in `AuthProvider.tsx` `bootstrap()`: check `session.expires_at` against now + 60s buffer. If stale, call `refreshSession()`; if refresh fails (refresh_token also dead), `signOut()` and fall through to anonymous re-signup. Users get unstuck on any page load instead of being soft-locked until they manually clear cookies.
- Related: `hasCompletedReading` was using `select(count: "exact", head: true)` which gets aborted (ERR_ABORTED) under certain RLS + stale-auth combinations. Swapped to `select("id").limit(1)` existence check. Error logs also standardized to single-line strings (`code=X message=Y details=Z hint=W`) because some log pipes serialize objects as `"[object Object]"`.

### ✅ Persistence & history
- Supabase Postgres. Anonymous Supabase sessions by default; magic-link email upgrade preserves all history via `auth.updateUser({email})`.
- Tables: `readings` (question, spread, interpretation, locale, status), `messages` (user/assistant follow-ups), `daily_cards` (cron-seeded), `push_subscriptions` (per-device).
- RLS: per-user on everything except `daily_cards` (public-readable).
- `/readings` list page + `/readings/[id]` detail page. Read-only detail — cards shown face-up, opening letter + follow-up transcript rendered with the same styling as the live flow.

### ✅ 22 Major Arcana
All 22 cards with EN + ZH names, upright + reversed keywords (both locales), numeral, and a geometric glyph. 30% reversed draw probability. See `lib/tarot.ts`. (Minor arcana intentionally **out of scope for MVP**.)

### ✅ i18n (EN + ZH)
Typed dict in `lib/i18n.ts` with `TKey` union; `t(key)` enforces typos at compile time. `LocaleProvider` reads from localStorage + `navigator.language`, flips `<html lang>` which CSS uses to swap font tokens. `LocaleSwitcher` dropdown in every header. Chinese Luna prompts live in `lib/characters/luna.ts` (reading / followup / chat / daily modes, each with its own zh block) — they're **separate prompts**, not translations.

### ✅ Daily card
- Table `daily_cards (date PK, card_id, reversed, interp_en, interp_zh)`.
- Vercel Cron `GET /api/cron/daily` at **16:05 UTC** (=00:05 Beijing) picks a random Major excluding yesterday's, generates EN + ZH notes in parallel via Luna's `daily` mode prompt (in `lib/characters/luna.ts`), upserts. Auth: `Authorization: Bearer $CRON_SECRET`. `?force=1` re-rolls.
- Public page `/daily`: card + Luna's single-paragraph note. Falls back to a deterministic day-of-year card with "the quiet version — no note tonight, just the card" label when the DB has no row.

### ✅ Web Push
- Table `push_subscriptions (endpoint UNIQUE, p256dh, auth, locale, user_agent)`.
- `lib/push.ts` wraps `web-push` with `sendToOne` (returns typed `ok | gone | error`) and `sendToMany` (batches of 50).
- `lib/push-client.ts` handles permission → SW ready → `pushManager.subscribe` → POST `/api/push/subscribe`.
- `components/PushToggle.tsx` in `/daily`. Five render branches: unsupported / iOS-not-standalone / denied / subscribed / default. Never auto-prompts.
- Vercel Cron `GET /api/cron/push-daily` at **16:15 UTC** (10min after daily) fans out the new card. Dead endpoints (404/410) get reaped.
- Service worker: `public/sw.js` — handles `push` + `notificationclick`, network-first doc nav with `/offline` fallback, never touches `/api/` or `/auth/`.

### ✅ Share card
- `GET /api/share/[id]/og` — RLS-scoped 1080×1920 PNG. Owner-only. Uses `next/og` + locally-shipped TTF fonts (Alegreya italic + Noto Serif SC subset, pre-decompressed from `@fontsource` WOFF2 by `scripts/prepare-share-fonts.mjs`).
- Template: kicker + date, three mini cards (reversed shown via badge, not rotation — upside-down text is unreadable), Luna's nudge quote centered, `✦ noctua` wordmark.
- `components/ShareSheet.tsx` — bottom sheet with preview + Download + `navigator.share` (when supported, files-first with text fallback). Wired into reading flow completion + `/readings/[id]`.

### ✅ PWA
- `app/manifest.ts` (served `/manifest.webmanifest`), `app/icon.tsx` (dynamic PNG icons: 32, 192, 512, 512-maskable), `app/apple-icon.tsx` (180×180 iOS). Icons are **SVG paths only** — no font dependency — so they render identically at every size and platform.
- `public/sw.js` minimal offline shell, registered by `components/PWAInit.tsx` in production (dev escape hatch: `?enable-sw=1` sets a sessionStorage flag).
- `components/InstallPrompt.tsx` surfaces 4.5s after first reading completes. iOS path = inline step-by-step instructions (no API); Android path = `beforeinstallprompt`.
- **Safe-area fix** (`globals.css`): `env(safe-area-inset-*)` padding on body so iOS notch doesn't overlap the header.

### ✅ Social / SEO
- `app/opengraph-image.tsx` — 1200×630 share preview with "Three cards. One question. After dark." headline.
- `app/robots.ts` + `app/sitemap.ts` — public pages indexed (`/`, `/daily`, `/privacy`, `/terms`); `/api/`, `/auth/`, `/readings*` / `/reading/` blocked.
- `lib/site.ts` — canonical URL helper (env → Vercel auto → fallback) wired into `metadataBase`.

### ✅ Legal
- `/privacy` — what we store, third parties, user rights, cookies, kids. EN + ZH.
- `/terms` — service terms + user-facing disclaimer ("not fortune-telling / not medical / not therapy / not always right") + crisis hotlines for CN mainland / HK / TW / global. EN + ZH.
- Footer on `/` links to both.
- `lib/legal.ts` — `LAST_UPDATED` + `CONTACT_EMAIL` (currently `hello@noctua.app`, **replace before any marketing push**).

### ✅ 404 + error boundary
- `app/not-found.tsx` — "That page isn't here. Nothing ominous — just a link that didn't lead anywhere." Bilingual inline (no locale context outside the app tree).
- `app/error.tsx` — global error boundary with reset button + digest.

### ✅ Analytics (PostHog)
- `lib/analytics.ts` — typed `EventMap`. Adding a new event requires touching this file, which forces naming review + privacy review in one place.
- **Hard privacy rule at top of file**: never capture question text, Luna's replies, follow-up bodies, or card interpretations. Metadata only.
- Events: `landing_viewed`, `language_switched`, `reading_started/completed/failed`, `retell_used`, `followup_sent/completed`, `share_opened/downloaded/native/generate_failed`, `signin_started/sent/completed`, `install_prompt_shown/accepted/dismissed`, `push_*`, `chat_opened/gated/message_sent/reply_completed`, `quota_reached` (surface: reading|chat), `waitlist_pro_opened/submitted`.
- `components/PostHogProvider.tsx` — side-effect-only (returns null), mounted as a sibling to the app tree (not wrapping `children`) to avoid Suspense-triggered hydration mismatches. Identifies anon users, aliases to email on upgrade, fires `$pageview` on App Router navigations.

---

## 5. Codebase map

```
noctua/
├── app/
│   ├── layout.tsx               # root. AuthProvider + LocaleProvider + PostHog + PWA init.
│   ├── page.tsx                 # landing. Hero card (card-float animation 22px/4.5s) +
│   │                            # slogan + Luna first-person letter + today's-card + CTA.
│   ├── globals.css              # Tailwind v4 @import + .letter-body / .legal-doc / .btn-ink /
│   │                            # .journal-input + safe-area insets on body.
│   ├── reading/new/page.tsx     # The reading flow. 3-phase state machine (compose → shuffling
│   │                            # → revealing → reading). Daily quota counter, QuotaModal wire.
│   │                            # Bottom CTA row: 继续聊 → /chat + share + 就到这儿.
│   ├── readings/page.tsx        # history list (auth-gated)
│   ├── readings/[id]/page.tsx   # read-only detail of a past reading
│   ├── chat/page.tsx            # /chat — free-form companion chat. Gated on completed reading.
│   │                            # Empty thread stays empty. Bubble UI, sticky composer, typing
│   │                            # dots, clear button, quota counter, QuotaModal.
│   ├── daily/page.tsx           # public daily card page. RLS public SELECT on daily_cards.
│   ├── offline/page.tsx         # SW fallback
│   ├── auth/signin/page.tsx     # magic-link form
│   ├── auth/callback/route.ts   # exchangeCodeForSession
│   ├── privacy/page.tsx         # legal, EN + ZH inline
│   ├── terms/page.tsx           # legal + disclaimer, EN + ZH inline
│   ├── not-found.tsx / error.tsx
│   ├── manifest.ts / icon.tsx / apple-icon.tsx / opengraph-image.tsx / robots.ts / sitemap.ts
│   └── api/
│       ├── reading/route.ts         # POST — opening Luna stream. Quota + token-budget gated.
│       │                            # max_tokens: 800, stream_options.include_usage.
│       ├── chat/free/route.ts       # POST — free-form companion chat stream. Bridge context
│       │                            # from latest reading, time-aware. max_tokens: 300. Quota
│       │                            # + token-budget gated.
│       ├── waitlist/pro/route.ts    # POST { email, surface } — inserts into waitlist_pro.
│       │                            # Idempotent on lower(email) unique index.
│       ├── share/[id]/og/route.tsx  # GET — 9:16 share PNG (owner-only via RLS)
│       ├── push/subscribe/route.ts  # POST — upsert push_subscriptions row
│       ├── push/unsubscribe/route.ts
│       └── cron/
│           ├── daily/route.ts        # GET — generate today's card (CRON_SECRET bearer)
│           └── push-daily/route.ts   # GET — fan-out today's card to all subs
│
├── components/
│   ├── AuthProvider.tsx         # Supabase session + anon bootstrap + stale-session refresh/re-anon.
│   ├── LocaleProvider.tsx       # i18n context, localStorage, <html lang> sync
│   ├── LocaleSwitcher.tsx       # EN/中 dropdown
│   ├── PostHogProvider.tsx      # side-effect only (returns null). identify + $pageview.
│   ├── PWAInit.tsx              # registers /sw.js in prod (or dev with ?enable-sw=1)
│   ├── InstallPrompt.tsx        # bottom sheet, iOS instructions / Android beforeinstallprompt
│   ├── PushToggle.tsx           # 5 render states; on /daily
│   ├── ShareSheet.tsx           # preview + download + navigator.share
│   ├── QuotaModal.tsx           # 3-stage modal: wall → waitlist email → done. Shared by
│   │                            # reading + chat surfaces. Takes `surface: "reading" | "chat"`.
│   ├── UserMenu.tsx / Wordmark.tsx
│   └── TarotCard.tsx            # 3D flip card with pattern back + face. sm/md/lg sizes.
│
├── lib/
│   ├── i18n.ts                  # typed dict (EN + ZH) + WAITING_MESSAGES arrays
│   ├── analytics.ts             # typed EventMap + track() helper. Privacy rules enforced.
│   ├── tarot.ts                 # 22 Major Arcana data + drawThree() + cardName()
│   ├── llm.ts                   # getLLMClient() lazy init + LLM_MODEL
│   ├── characters/              # Character registry — the NEW way prompts live.
│   │   ├── types.ts             #   Character type, PromptMode union, shared prompt builders
│   │   │                        #   (buildReadingUserPrompt, buildDailyUserPrompt).
│   │   ├── luna.ts              #   Full Luna persona doc + 4 modes × 2 locales of prompts.
│   │   ├── kai.ts               #   Sprint-3 placeholder (is_active=false in DB). Real prompts
│   │   │                        #   come when we ship the Kai skin.
│   │   └── index.ts             #   REGISTRY + getCharacter() + systemPromptFor(id,mode,locale)
│   ├── share.ts / share-fonts.ts
│   ├── push.ts / push-client.ts / pwa.ts
│   ├── legal.ts / site.ts
│   ├── db/
│   │   ├── readings.ts          # createReading, finalizeReading, retellReading,
│   │   │                        # listReadings, getReading, listMessages, insertMessage
│   │   ├── daily.ts             # todayUtcDate(), getDailyCard, getLatestDailyCard
│   │   ├── chat.ts              # listChatMessages, insertChatMessage, hasCompletedReading,
│   │   │                        # clearChatHistory. Single-line error logs (structured).
│   │   ├── quota.ts             # READING_DAILY_LIMIT=3, CHAT_DAILY_LIMIT=30.
│   │   │                        # getTodayReadings / getTodayChatUserTurns /
│   │   │                        # hasReadingQuota / hasChatQuota. Fail-closed on DB error.
│   │   └── usage.ts             # Token backstop. DAILY_TOKEN_BUDGET (env, default 30k).
│   │                            # getTodayTokens, hasBudgetRemaining, recordUsage,
│   │                            # estimateTokens (char fallback if provider drops usage).
│   └── supabase/
│       ├── client.ts / server.ts / session.ts / admin.ts
│
├── proxy.ts                     # Next 16's middleware rename. Calls updateSession on every req.
├── supabase/migrations/
│   ├── 001_initial_schema.sql      # readings + messages + RLS
│   ├── 002_daily_cards.sql         # daily_cards + public-select RLS
│   ├── 003_push_subscriptions.sql  # push_subscriptions + per-user RLS
│   ├── 004_characters.sql          # characters + user_character_state. Seeds Luna (active)
│   │                               # and Kai (inactive). Adds readings.character_id w/ backfill.
│   ├── 005_chat_messages.sql       # chat_messages (per-user per-character thread).
│   ├── 006_usage_daily.sql         # usage_daily (invisible token backstop).
│   └── 007_waitlist_pro.sql        # waitlist_pro (Pro waitlist email capture).
├── scripts/
│   └── prepare-share-fonts.mjs     # wawoff2 → TTF. Run once after bumping @fontsource.
├── public/
│   ├── sw.js                       # service worker (push + fetch + notificationclick)
│   ├── manifest.webmanifest        # generated from app/manifest.ts
│   └── fonts/share/                # pre-decompressed TTFs for Satori
├── vercel.json                     # cron schedule
├── PROJECT.md / PROJECT.zh.md      # this doc (bilingual)
└── AGENTS.md / CLAUDE.md           # WARNING: "This is NOT the Next.js you know" — Next 16
                                    # breaking changes. Read node_modules/next/dist/docs/
                                    # before editing anything.
```

---

## 6. Database schema

From three SQL migrations in `supabase/migrations/`. All RLS enabled.

### `readings`
```
id uuid PK, user_id uuid (auth.users FK, ON DELETE CASCADE),
question text, spread jsonb (DrawnCard[]), interpretation text,
locale text DEFAULT 'en',
character_id text NOT NULL DEFAULT 'luna' (FK → characters.id, added in 004, backfilled),
status text CHECK ('pending'|'complete'|'failed') DEFAULT 'pending',
created_at timestamptz, updated_at timestamptz (trigger auto-update)
```
RLS: own-rows-only for select/insert/update/delete (`auth.uid() = user_id`).

### `messages`
```
id uuid PK, reading_id uuid (readings FK, ON DELETE CASCADE),
role text CHECK ('user'|'assistant'), content text, created_at timestamptz
```
RLS: accessible iff parent reading's user_id = auth.uid().

### `daily_cards`
```
date date PK,        -- one row per UTC day
card_id text, reversed bool DEFAULT false,
interp_en text, interp_zh text, created_at timestamptz
```
RLS: **public SELECT** (`using (true)`). Writes only via service role (cron).

### `push_subscriptions`
```
id uuid PK, user_id uuid (auth.users FK),
endpoint text UNIQUE, p256dh text, auth text,
locale text DEFAULT 'en', user_agent text NULL, created_at
```
RLS: own-rows-only. Fan-out cron reads with service role.

### `characters` (migration 004)
```
id text PK,                              -- "luna", "kai"
display_name_en text, display_name_zh text,
tagline_en text, tagline_zh text,
portrait_url text NULL, portrait_thumb_url text NULL,
theme_color text DEFAULT '#f0a53a',
is_active bool DEFAULT true, sort_order int, created_at
```
RLS: public SELECT where `is_active = true`. Writes are service role only (migrations / admin panel). **Prompt TEXT does NOT live here** — it lives in `lib/characters/*.ts` so voice changes land via PR review, not runtime writes.

### `user_character_state` (migration 004)
```
(user_id, character_id) PK, is_current bool,
chat_count int, reading_count int, last_interaction_at, created_at
```
Partial unique index enforces at most one `is_current = true` row per user. RLS own-rows. Currently written only as a placeholder for future memory / proactive-push systems — the app reads single-character `DEFAULT_CHARACTER_ID` today.

### `chat_messages` (migration 005)
```
id uuid PK, user_id uuid, character_id text DEFAULT 'luna',
role text CHECK ('user'|'assistant'), content text, created_at
```
RLS: own-rows-only (select/insert/delete). Index on `(user_id, character_id, created_at)` for thread retrieval. Per-(user, character) thread for the `/chat` free-form surface. Distinct from `messages` (which is still attached to a specific `reading_id` and was the in-reading followup table — now effectively unused since the in-page followup UI was removed).

### `usage_daily` (migration 006)
```
(user_id, date) PK, prompt_tokens int, completion_tokens int, updated_at
```
RLS: users read own rows (for UI). Service role writes — user code can't inflate their own counters. Populated by `recordUsage()` at stream close in `/api/reading` and `/api/chat/free`. Invisible to users: enforces the per-day LLM-token backstop (default 30 000).

### `waitlist_pro` (migration 007)
```
id uuid PK, email text, user_id uuid NULL,
surface text CHECK ('reading'|'chat'), created_at
```
Unique index on `lower(email)` — re-submissions are idempotent. RLS insert-own-or-anon. Nobody reads from the client — service role only for export / eventual marketing. `surface` records which wall drove the signup so we can compare conversion by surface.

### Auth
Supabase-managed `auth.users`. Anonymous sign-in is **enabled** in project settings (users had to toggle it manually; don't disable). Access-token expiry is handled by `AuthProvider.tsx` bootstrap (refresh or re-anon if stale).

---

## 7. Environment variables

All set in Vercel → project → Settings → Environment Variables, Production + Preview + Development. Also mirrored in local `.env.local` (gitignored).

| Var | Used by | Notes |
| --- | --- | --- |
| `LITELLM_API_KEY` | server | LLM access |
| `LITELLM_BASE_URL` | server | `https://litellm.westlake.ink` |
| `LITELLM_MODEL` | server | `minimax-m2.7` currently — changeable without code edit |
| `NEXT_PUBLIC_SUPABASE_URL` | both | `https://xrpkxcbhsbcxysielnrc.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | both | publishable key (`sb_publishable_...`) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | bypasses RLS. NEVER prefix with `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_POSTHOG_KEY` | client | `phc_sWaTYRQsyYeJ8aGaRB4CBLgoTuDtzXcuJi7PnsbGhtYn` |
| `NEXT_PUBLIC_POSTHOG_HOST` | client | optional. defaults to `https://us.i.posthog.com`. |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | client | push `applicationServerKey` |
| `VAPID_PRIVATE_KEY` | **server only** | signs outbound push messages |
| `VAPID_SUBJECT` | server | `mailto:hello@mynoctua.com` |
| `CRON_SECRET` | server | `Bearer` required on `/api/cron/*` |
| `NEXT_PUBLIC_SITE_URL` | both | `https://mynoctua.com`. Used by `siteUrl()` + metadataBase. |
| `DAILY_TOKEN_BUDGET` | server | Optional. Tokens/user/day for the invisible cost backstop. Defaults to `30000` if unset. Raise if chat turn cap starts feeling tight for real users; lower if LLM spend is running hot. LiteLLM side also enforces a total project budget — set it in the LiteLLM console. |

Build-time note: earlier versions broke when `LITELLM_API_KEY` wasn't set during Vercel's page-data collection. Fixed in PR #8 — LLM client now lazy-init via `lib/llm.ts`.

---

## 8. Deployment & release

1. **All merges to `main` → automatic Vercel deploy**. Vercel is connected to GitHub, no manual trigger needed.
2. **DB migrations**: paste `supabase/migrations/00X_*.sql` into the Supabase SQL Editor. They're idempotent (`if not exists`, `drop policy if exists`). There is no automated migration runner.
3. **Vercel Cron** is configured in `vercel.json` at the repo root:
   - `/api/cron/daily` → `5 16 * * *` (UTC)
   - `/api/cron/push-daily` → `15 16 * * *` (UTC)
   - Both require `CRON_SECRET` bearer; Vercel attaches it automatically.
4. **Manual cron trigger** (for testing or rerolls):
   ```bash
   curl -H "Authorization: Bearer $CRON_SECRET" https://mynoctua.com/api/cron/daily
   ```
5. **PostHog events** start flowing the moment a page loads. Dashboard → Live Events to watch.

---

## 9. Development commands

```bash
cd noctua
pnpm install          # first time / after dep changes
pnpm dev              # local dev server on :3000
pnpm run build        # prod build — runs TS type check. MUST pass before any push.
pnpm run lint         # eslint
```

**Launch the local preview (Claude Code)**: dev server is kept running via Preview MCP tools. If it dies, `preview_start` with name `noctua` respawns it. `preview_eval`, `preview_click`, `preview_screenshot`, `preview_logs`, `preview_network` are the main ones.

**Branch / PR convention** (established via git history):
- Work on `feat/<thing>` or `fix/<thing>` or `polish/<thing>` branches
- Commit messages: conventional-ish but with a multi-paragraph body explaining *why*, not just *what*. Always include `Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>` trailer.
- PR bodies: **Summary / What ships / Reviewer notes / Test plan** sections. User reads them.
- User merges PRs via GitHub UI, then tells Claude "合并好了".

---

## 10. Conventions & rules worth knowing

### Character voice (this is the product)
The prompts in `lib/characters/` are the main quality lever. Luna's are hard-won; Kai's will need the same care. `lib/luna-prompt.ts` and `lib/daily-prompt.ts` were removed in Sprint 1 — if docs reference them, docs are out of date. Do not casually relax voice rules. Luna-specific rules:

- Warm but not saccharine; direct but not cold; "a friend five years older who has seen some things".
- Zero spiritual-industrial-complex language: no "energy / vibration / higher self / divine feminine / ascension / manifestation / sacred journey / universe conspiring".
- No oracle-speak: no "the cards are telling me…" or "your higher self knows…".
- Interpretation is a mirror, not a forecast. Never "you will" or "this will happen".
- Always ends with `Tonight's nudge:` / `今晚的一点建议：` + one specific physical-or-linguistic action.
- **Chinese Luna is NOT a translation of English Luna** — the ZH prompt has its own explicit "anti-translation-speak" rules with concrete bad-pattern examples. Adding new Luna copy in Chinese: check existing ZH prompt first, don't translate from EN.

### Adding / editing a character
- Prompt text: `lib/characters/<id>.ts` — four `PromptMode`s (`reading | followup | chat | daily`) × two locales, each a complete calibrated system prompt. Modes share themes (voice rules, forbidden vocab, crisis safety) but differ in length, pacing, structure. Register the character in `lib/characters/index.ts` under `REGISTRY`.
- DB metadata: add a row in `characters` table via migration (display names, tagline, portrait URLs, theme color, is_active, sort_order). Do NOT store prompt text in DB — prompts flow through PR review, not admin panel.
- Art: each character has its own 22-card deck illustration set. Style must differ visibly from Luna's (color palette, line quality, mood) — the whole point of "character-as-skin" is that Luna's world and Kai's world don't look like the same app with a name swap. See Section 11 "Pending" for the Luna deck art plan.
- Make sure `/chat` and `/reading/new` both pass `character_id` through all the way to `/api/chat/free` and `/api/reading`. Currently both hard-code `DEFAULT_CHARACTER_ID = "luna"` — switching that is a Sprint 3 task.

### Privacy rules (written into `lib/analytics.ts` header)
- Never send question text, Luna's replies, follow-up bodies, or any user free-form content to PostHog or anywhere else off-device.
- Only metadata: lengths, card ids, durations, locale, booleans, turn counts.
- `autocapture: false` on PostHog by design — instruments are explicit.
- Adding a new event: edit `EventMap` in `lib/analytics.ts` (this is the chokepoint).

### i18n patterns
- Everything user-visible goes through `t("key")` from `useLocale()`.
- Legal pages break this convention — they're long-form prose inline per-locale to avoid bloating the dict.
- Add keys by updating the `Dict` type + EN + ZH blocks; TS will flag mismatches.
- Font tokens are remapped by `html[lang="zh"]` in globals.css so any class using `var(--font-display)` etc. automatically gets the right face.

### Tailwind v4 gotcha
- Custom CSS classes in `globals.css` are scanned for inclusion. Satori (in the share card + OG image) ran into this: `.prose-legal` got purged because Tailwind v4 has special handling for `prose-*` (legacy typography plugin). Renamed to `.legal-doc`. **If a custom class mysteriously doesn't apply, check the compiled CSS file in `.next/dev/static/chunks/app_globals_*.css` to see if it got purged.**

### Satori quirks (next/og)
- Doesn't accept WOFF2 — needs TTF/OTF bytes. `public/fonts/share/` has pre-decompressed subsets.
- `justify-content: space-between` on column flex doesn't always work — use absolute positioning or explicit flex:1 spacers.
- `margin-top: auto` unreliable too.
- No React fragments inside SVGs. Wrap in `<g>` instead.
- Weight types must be the literal union `100|200|…|900`, not `number` — enforce in types (`FontWeight` in `lib/share-fonts.ts`).
- U+2600+ symbols (zodiac, alchemical) are not in the body fonts. Draw them as SVG paths.

### Header-overlap fix on iOS
`globals.css` body has `padding: env(safe-area-inset-*)`. If you ever remove that, PWA standalone mode on iPhones with notches will hide the header under the status bar. Don't.

### React hydration
PostHogTelemetry is mounted as a sibling to the app tree (NOT wrapping `children`). Reason: it uses `useSearchParams` which needs a Suspense boundary, and wrapping children in Suspense suspends real page HTML on the server, causing hydration mismatches.

---

## 11. Pending / next work

What's live: MVP reading flow + daily card + share card + push + PWA + anon-auth + companion-v1 chat + soft paywall w/ Pro waitlist. What's next, in priority order the owner and Claude have agreed on:

### Next (art direction — Luna's deck)
**22-card Major Arcana illustration set for Luna, via AIGC.** The product has been text-and-brand-colors only so far; the cards themselves are minimal figures + roman numerals + glyphs on a cream rectangle. Shipping hand-designed art is the next visible quality jump, and it's the foundation for the character-as-skin strategy below.

**Art direction (Luna's deck)**:
- Reference stack: Penguin Classics covers + Alan Lee illustrations + simplified Mucha / Art Nouveau + Aubrey Beardsley line work + old bookplate engravings + Pamela Colman Smith (RWS) deck but **less busy, more spacious**.
- Avoid absolutely: Insta-mystic decks (Wild Unknown, Morgan Greer), crystal/gemstone/vibration imagery, neon/cyberpunk, anime/manga, shadow-witch aesthetics, Rider-Waite chromatic overload.
- Palette anchored to brand: amber `#f0a53a`, wine `#b04e3e` (accent only), ink black `#1a130f`, paper cream (the existing card face). Don't invent new hues.
- Composition: one central figure/motif per card, generous negative space, subtle double border, top = roman numeral, bottom = card name. Never depict Luna herself (she's the reader, not the subject).

**AIGC workflow — the #1 trap is style drift across 22 cards**:
1. Write a one-page `art/style-bible.md` (palette blocks, type samples, explicit do/don't, 3 mood-board references).
2. Pick **ONE anchor card** and iterate 30-50 times until it's locked. Recommended anchor: **IX The Hermit** (most Luna-coded — solitary, lamp, bookshop vibe). NOT 0 The Fool — too done-to-death.
3. Lock prompt + LoRA + seed from the anchor. For every subsequent card: same base prompt + the anchor image as image-to-image reference. One card at a time, compare to the previous card before moving on.
4. After all 22, lay them out together and redo the 2-3 most drifted.

Output: 22 PNGs (or SVGs if the tool can do it) replacing the current `CardFace` rendering in `components/TarotCard.tsx`. Likely becomes `public/cards/luna/<card-id>.png` + a switch in `TarotCard` that reads the character's art pack.

### After Luna's deck (validation checkpoint before Kai)
Two weeks of passive observation:
- Are users screenshotting / sharing the reading or the cards? (`share_downloaded` + social mentions).
- Is there chat volume worth the token cost? What's `waitlist_pro_submitted` conversion?
- Are DAU / return rates moving?

**Only if those signals are positive → commit to Kai.** Character-as-skin is expensive art-side; don't burn it before Luna validates.

### Character-as-skin (Kai, Sprint 3, gated on the above)
Kai is already seeded in `characters` as `is_active=false`. Real work:
1. Write Kai's persona doc + all 8 prompts (reading/followup/chat/daily × en/zh) in `lib/characters/kai.ts`. He's 22, direct, cuts instead of explains, contrast to Luna's 31-year-old slow warmth. ZH voice especially needs its own register — shorter, snappier, dryer than Luna.
2. Kai's own 22-card deck (same AIGC workflow, but different anchor style — probably colder palette, harder line, less nostalgic).
3. `characters` table: flip Kai's `is_active=true`, set `theme_color='#b04e3e'` (wine) + his portraits.
4. **Page chrome per character**: `/reading/new`, `/chat`, and `/readings/[id]` all swap their accent color + possibly background gradient when `character_id='kai'`. The framework's already there — `characters.theme_color` is read, just needs UI plumbing.
5. Character picker: probably lives on `/` or in the user menu. Reads from `characters` where `is_active=true`.
6. Per-character `user_character_state.is_current`: whichever character the user picked stays picked until they switch.

**Cost estimate**: art alone is 2-3 weeks part-time with AIGC. Prompts + plumbing another week.

### Memory system (deferred to native app version)
pgvector is installable on Supabase in one click. The architecture would be:
- `memories` table (id, user_id, content, embedding vector(1536), importance, created_at)
- Every N chat turns or on "heavy" user messages, run an embedding API call + store
- At next request, query top-K similar memories and prepend in the bridge system message

Not done yet because: owner decided to defer personal-memory work to the native app. Web PWA version ships with the 40-turn history cap as the only "memory" Luna has. Revisit when the app is being planned, not before.

### Google / Apple OAuth (deferred to native app version)
Google OAuth is a half-day job on current Supabase (build Google Cloud OAuth client → paste into Supabase dashboard → wire a button). Apple is a full day + `$99/yr Apple Developer Account`. Owner decided neither is needed for the web version — anonymous sign-in + magic-link upgrade covers the current flows and adding OAuth buttons just puts friction on the first-reading path. Revisit when native app is planned (Apple Sign In is effectively mandatory for App Store submission).

### Near-term ops still pending
- **Swap Supabase SMTP**. Default SMTP is 2 mails/hour, whitelisted addresses only. Before any marketing: configure **Resend** (free 3000/mo) as custom SMTP in Supabase Auth settings. Owner has domain `mynoctua.com`, can set DKIM/SPF in Porkbun.
- **Real contact email**. `lib/legal.ts` has `CONTACT_EMAIL = "hello@noctua.app"` as placeholder. Replace.
- **LiteLLM total budget alert** in the LiteLLM console (set a monthly USD ceiling + 80% email alert). The per-user token cap is the app-side guard; the LiteLLM budget is the business-side guard if the app-side ever has a gap.
- **iOS Web Push smoke test**. Still never validated a push land on a real iPhone from `/daily`'s PushToggle.

### Out of scope (long-term / explicitly not now)
- Full 78-card deck (minor arcana)
- Star chart / astrology
- Native iOS app (planned, not scoped)
- Annual subscription tier (after Pro monthly validates)
- Real-time astrologer chat
- Payment integration (Stripe / Paddle / Lemon Squeezy) — waiting on waitlist-conversion signal

### Known soft issues
- **iOS Web Push** only works after adding to home screen + 16.4+. `PushToggle` handles this with a "add to home screen first" note, but **we've never actually seen a real push land on a real iPhone**.
- **Some card glyphs** (♋ ♈ ♃) default to emoji presentation. Fixed with `\uFE0E` variation selector in `TarotCard.tsx`. If a new card with a similar codepoint goes in and doesn't have that handling, it'll render as a purple emoji sticker.
- **No error observability beyond PostHog + console**. Sentry is worth adding once there are real users.
- **Magic-link email delivery** untested end-to-end on production — default Supabase SMTP may or may not actually land.
- **Character picker UI doesn't exist yet**. `DEFAULT_CHARACTER_ID='luna'` is hard-coded on both reading and chat pages. When Kai ships, replace both.

---

## 12. How the user collaborates

(For a new Claude session — saves you from re-learning.)

- **Chinese-first responses**, but code + commit messages + PR bodies in English. The user switches to Chinese commentary mid-conversation.
- **Concise, concrete**. User has a software eng background; they want "here's what I did and why", not "let me explain what a Provider is". They'll say "继续" or "开始吧" to move forward; don't over-explain before acting.
- **Honesty > niceness**. If an approach has downsides (e.g., "self-hosting an MVP is more work than it's worth"), say so with specifics. User made the Vercel call because the honest tradeoff was laid out.
- **PR-based workflow**. Every change lands as a feature branch + PR the user merges. Don't commit directly to main. Don't force-push. Don't amend existing merged commits.
- **User is hands-on with deployments but not infra-expert**. Walk through "go to this URL → click this button → paste this value" when asking them to do ops steps. Don't assume they know what SMTP / Vercel / a cron spec means until proven.
- **PR bodies**: user reads them. Keep to the established structure (Summary / What ships / Reviewer notes / Test plan).
- **Memory-related**: auto-memory is enabled under `/Users/zhanghaoqing/.claude/projects/-Users-zhanghaoqing-dev-opc/memory/`. Reference or write memories per the standing instructions.

---

## 13. Incident log (for pattern recognition)

Things that have broken and how they were fixed — read once so you can recognize the shapes:

- **`headers.begin` / `headers.back` cluttered the header** — removed both. Wordmark is clickable to home; main CTAs live in the hero.
- **Fonts in dropdown rendered as tofu (白框)** — Tailwind purged `.prose-legal` because of typography-plugin collision with `prose-*` prefix. Renamed to `.legal-doc`. Pattern: if a custom class doesn't apply, check compiled CSS; may need to rename away from reserved prefixes.
- **Supabase anonymous sign-ins disabled by default** — user had to enable in Auth → Providers. First-time-setup gotcha.
- **Vercel build "Missing credentials" on `/api/chat`** — `new OpenAI()` at module top-level threw during page-data collection. Fixed by lazy-init in `lib/llm.ts`. Pattern: never construct LLM/third-party clients at module scope in route files; always lazy.
- **TS 5.7 `Uint8Array<ArrayBufferLike>` incompatible with `PushManager.applicationServerKey`** — fix: construct `new Uint8Array(new ArrayBuffer(n))` and annotate return type `Uint8Array<ArrayBuffer>`.
- **Satori `weight: number` rejection** — Satori types weight as literal union. Mirror as `FontWeight` in `share-fonts.ts`.
- **iOS PWA header under status bar** — missing `env(safe-area-inset-*)` on body. Added padding. Important: `body::before/after` overlays stay edge-to-edge because they're `position: fixed`.
- **Share card reversed cards showed upside-down text** — changed to a "reversed" badge under the card instead of rotating the face 180°.
- **OG image layout `space-between` / `margin-top: auto` ignored by Satori** — use absolute positioning with explicit `top: Npx`.
- **pnpm installed deps into `/opc/package.json`** (parent dir, where there was no repo) — always run `pnpm add` from inside `noctua/`. If it happens again, delete the stray `/opc/package.json` + `/opc/pnpm-lock.yaml` and re-add in the right cwd.
- **middleware hydration mismatch from PostHogProvider** — use-search-params behind a Suspense boundary wrapped children, causing SSR to suspend real HTML. Fixed by making PostHogTelemetry a null-rendering sibling, not a wrapper.
- **Fast Refresh stale state** — occasionally affects auth/locale behavior. Hard reload fixes. If an edit "should work but doesn't", try cache-busting query.
- **Minimax rejects multi-system messages** — `chat.completions.create` with 2+ consecutive `role: "system"` turns returns `"invalid chat setting (2013)"`. Solution: concatenate system parts with `\n\n———\n\n` into a single system message. `/api/chat/free` does this for prompt + bridge (+ previously + opening nudge).
- **Minimax "chat content is empty"** — when we briefly generated an opening line and sent ONLY system turns (no user), Minimax rejected with `"chat content is empty"`. Worked around by including a minimum-viable user turn ("（我打开了聊天）"). That entire opening branch was later removed — empty thread now just waits — but the lesson is: never send an all-system payload to Minimax.
- **Minimax card-count hallucination** — despite the bridge message literally saying "你抽到的三张牌" followed by three labeled rows, Minimax would refer to "那两张牌" in follow-up questions. Fix: added an explicit `**这次一共抽了 3 张牌（不是 2 张，不是 4 张）**` line plus a "never invent counts, names, or interpretations" clause. Pattern: LLMs are unreliable about numeric exactness; bolt on numeric guardrails in the system message when it matters.
- **Luna's opening line "回来了" bug** — Sprint 2 had an LLM-generated opening on first /chat visit. Even with hard negative prompts forbidding reunion language, the model kept opening with "回来了" ("welcome back"), which was jarring because the user had just clicked through from the reading page without any absence. Two rounds of prompt tightening (negative examples, time-aware branching) didn't fix it reliably. Final fix: drop the opening entirely — empty thread stays empty, Luna waits for the user. Pattern: if you can't prompt your way out of a behavior, delete the feature that depends on the behavior.
- **Anonymous JWT expiry → soft lock** — browser tab idle past the 1h access_token TTL meant Supabase's in-tab refresh timer missed the wake-up; session stayed in cookies but every API call 401'd. UI silently degraded: `/chat` showed gate screen despite completed readings, because `hasCompletedReading` fell through to `return false` on error. Fix: `AuthProvider.bootstrap()` now checks `session.expires_at` and calls `refreshSession()` (or signs out + re-anons) before returning. Pattern: don't trust storage-only auth state on mount; validate it's alive.
- **PostgREST HEAD+count aborts under stale auth** — `.select("id", { count: "exact", head: true })` combined with RLS + an expired JWT manifested as Chrome `ERR_ABORTED` entries masquerading as network errors. Fix: use `.select("id").limit(1)` for existence checks (cheaper to read, no abort pattern). Keep `count: "exact", head: true` for quota-count queries where we actually need the number.
- **Supabase client error logging loses detail via console pipes** — `console.error("...", errorObject)` shows `[object Object]` through preview / CI log scrapers. Fix: log as a single formatted string `code=${e.code} message=${e.message} details=${e.details} hint=${e.hint}`. `lib/db/chat.ts` and `lib/db/quota.ts` follow this pattern; older files may not.

---

## 14. Things Claude should always do in this repo

1. **Read `AGENTS.md` + `node_modules/next/dist/docs/` for any Next.js API** before writing it, because Next 16 has breaking changes from Claude's training data.
2. **Honor the privacy rule** in `lib/analytics.ts`. No content text in events. Ever.
3. **Preserve character voices**. The prompt rules in `lib/characters/luna.ts` are hard-won. When Kai ships, `lib/characters/kai.ts` gets the same treatment. Don't paraphrase them.
4. **Build passes before push**. `pnpm run build` is the gate — it catches TS strict-mode issues that `pnpm dev` hides.
5. **PR body discipline**. Summary / What ships / Reviewer notes / Test plan. Keep it.
6. **Respond in Chinese** unless writing code/commits/PRs.
7. **Ask before doing risky/irreversible things**: DB migrations, domain changes, env rotations, force-pushes. User is collaborative; confirmation is cheap.

---

*End of snapshot. Good luck.*
