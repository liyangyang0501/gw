# Noctua — Project Snapshot

> Read this first if you're picking up the project cold.
> Last updated: **2026-04-18** (end of MVP launch sprint)
> Related docs in `/opc/`: `tarot-ai-prd.md` (product vision), `noctua-dev-plan.md` (4-week build plan with progress marks), `.impeccable.md` (design context), `FINAL-PRD.md` / `FINAL-TECH-DOC.md` (original planning).

---

## 1. What Noctua is (in 60 seconds)

An AI tarot reader aimed at "questions that keep you up at night". Mobile-first PWA, not a native app. The core flow:

1. User types a question in their own words (no template).
2. Three Major Arcana cards drawn (past / present / future, 30% chance reversed).
3. **Luna** — the tarot reader persona — streams back a 180-260-word letter-style interpretation ending with "Tonight's nudge: [one small concrete action]". No prediction, no oracle-speak; she reads like "a friend five years older who's seen some things, not a therapist, not a mystic".
4. User can keep asking follow-ups; Luna stays in voice.

Brand direction = "after dark / quiet study". Dark ink background, amber accents, serif editorial typography (Redaction for display, Alegreya for body, LXGW WenKai for Chinese handwriting). Everything feels like a letter slid under a door at dusk, not a chatbot.

Primary markets: bilingual from day one — English + Simplified Chinese. Luna has a fully separate Chinese system prompt so her ZH voice isn't translation-speak.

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
- **Landing page** `/`: hero card (idle-float animation), Luna letter with drop cap, today's-card teaser linking to `/daily`, final CTA. All copy bilingual, natural Chinese (no translation-speak).
- **Reading compose** `/reading/new`: question textarea + example chips. 3-phase transition: shuffle (1.6s) → reveal (staggered flips over ~3s) → reading (stream in).
- **Luna streaming** via `/api/reading`: anonymous-first auth-gated, bilingual system prompt. Waiting state shows three breathing amber dots + Hearthstone-style rotating flavor text (7 variants per locale).
- **Follow-up chat** via `/api/chat`: Luna's voice carries over, no repeated "Tonight's nudge". Turn index tracked for analytics.
- **Retell**: if user switches language mid-reading or after, a "let Luna retell in [new language]" button appears and overwrites the opening without changing the cards.
- **Handwriting-letter styling**: LXGW WenKai for Chinese body, Alegreya italic for English. Ma Shan Zheng drop caps in Chinese, Redaction in English.

### ✅ Persistence & history
- Supabase Postgres. Anonymous Supabase sessions by default; magic-link email upgrade preserves all history via `auth.updateUser({email})`.
- Tables: `readings` (question, spread, interpretation, locale, status), `messages` (user/assistant follow-ups), `daily_cards` (cron-seeded), `push_subscriptions` (per-device).
- RLS: per-user on everything except `daily_cards` (public-readable).
- `/readings` list page + `/readings/[id]` detail page. Read-only detail — cards shown face-up, opening letter + follow-up transcript rendered with the same styling as the live flow.

### ✅ 22 Major Arcana
All 22 cards with EN + ZH names, upright + reversed keywords (both locales), numeral, and a geometric glyph. 30% reversed draw probability. See `lib/tarot.ts`. (Minor arcana intentionally **out of scope for MVP**.)

### ✅ i18n (EN + ZH)
Typed dict in `lib/i18n.ts` with `TKey` union; `t(key)` enforces typos at compile time. `LocaleProvider` reads from localStorage + `navigator.language`, flips `<html lang>` which CSS uses to swap font tokens. `LocaleSwitcher` dropdown in every header. Chinese Luna prompts live in `lib/luna-prompt.ts` and `lib/daily-prompt.ts` — they're **separate prompts**, not translations.

### ✅ Daily card
- Table `daily_cards (date PK, card_id, reversed, interp_en, interp_zh)`.
- Vercel Cron `GET /api/cron/daily` at **16:05 UTC** (=00:05 Beijing) picks a random Major excluding yesterday's, generates EN + ZH notes in parallel via `lib/daily-prompt.ts`, upserts. Auth: `Authorization: Bearer $CRON_SECRET`. `?force=1` re-rolls.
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
- Events: `landing_viewed`, `language_switched`, `reading_started/completed/failed`, `retell_used`, `followup_sent/completed`, `share_opened/downloaded/native/generate_failed`, `signin_started/sent/completed`, `install_prompt_shown/accepted/dismissed`, `push_*`.
- `components/PostHogProvider.tsx` — side-effect-only (returns null), mounted as a sibling to the app tree (not wrapping `children`) to avoid Suspense-triggered hydration mismatches. Identifies anon users, aliases to email on upgrade, fires `$pageview` on App Router navigations.

---

## 5. Codebase map

```
noctua/
├── app/
│   ├── layout.tsx               # root. AuthProvider + LocaleProvider + PostHog + PWA init.
│   │                            # metadata: title, OG, twitter, apple-web-app, manifest, robots.
│   ├── page.tsx                 # landing. Hero card + Luna letter + today's-card link + final CTA.
│   ├── globals.css              # all custom CSS. Tailwind v4 @import + .letter-body /
│   │                            # .legal-doc / .btn-ink etc. + safe-area insets on body.
│   ├── reading/new/page.tsx     # ~700 LOC. The whole 3-phase flow. State machine between
│   │                            # compose / shuffling / revealing / reading, Luna stream,
│   │                            # follow-up chat, retell logic, analytics instrumentation.
│   ├── readings/page.tsx        # history list (auth-gated)
│   ├── readings/[id]/page.tsx   # read-only detail of a past reading
│   ├── daily/page.tsx           # public daily card page. RLS public SELECT on daily_cards.
│   ├── offline/page.tsx         # SW fallback
│   ├── auth/signin/page.tsx     # magic-link form
│   ├── auth/callback/route.ts   # exchangeCodeForSession
│   ├── privacy/page.tsx         # legal, EN + ZH inline
│   ├── terms/page.tsx           # legal + disclaimer, EN + ZH inline
│   ├── not-found.tsx            # custom 404
│   ├── error.tsx                # custom error boundary
│   ├── manifest.ts              # PWA manifest
│   ├── icon.tsx                 # dynamic PNG icons (32/192/512/maskable)
│   ├── apple-icon.tsx           # 180×180 iOS
│   ├── opengraph-image.tsx      # 1200×630 site-wide OG
│   ├── robots.ts                # /robots.txt
│   ├── sitemap.ts               # /sitemap.xml
│   └── api/
│       ├── reading/route.ts         # POST — opening Luna stream
│       ├── chat/route.ts            # POST — follow-up Luna stream
│       ├── share/[id]/og/route.tsx  # GET — 9:16 share PNG
│       ├── push/subscribe/route.ts  # POST — upsert push_subscriptions row
│       ├── push/unsubscribe/route.ts
│       └── cron/
│           ├── daily/route.ts        # GET — generate today's card (CRON_SECRET bearer)
│           └── push-daily/route.ts   # GET — fan-out today's card to all subs
│
├── components/
│   ├── AuthProvider.tsx         # Supabase session + anon bootstrap + signInWithEmail
│   ├── LocaleProvider.tsx       # i18n context, localStorage, <html lang> sync
│   ├── LocaleSwitcher.tsx       # EN/中 dropdown
│   ├── PostHogProvider.tsx      # side-effect only (returns null). identify + $pageview.
│   ├── PWAInit.tsx              # registers /sw.js in prod (or dev with ?enable-sw=1)
│   ├── InstallPrompt.tsx        # bottom sheet, iOS instructions / Android beforeinstallprompt
│   ├── PushToggle.tsx           # 5 render states; on /daily
│   ├── ShareSheet.tsx           # preview + download + navigator.share
│   ├── UserMenu.tsx             # header avatar / sign-in link
│   ├── Wordmark.tsx             # ✦ noctua
│   └── TarotCard.tsx            # 3D flip card with pattern back + face. sm/md/lg sizes.
│                                # Reads `useLocale()` to localize name + position label.
│
├── lib/
│   ├── i18n.ts                  # typed dict (EN + ZH) + WAITING_MESSAGES arrays
│   ├── analytics.ts             # typed EventMap + track() helper. Privacy rules enforced.
│   ├── tarot.ts                 # 22 Major Arcana data + drawThree() + cardName()
│   ├── luna-prompt.ts           # LUNA_SYSTEM_PROMPT_EN / _ZH, chat-mode addendum,
│   │                            # buildReadingPrompt(question, spread, locale)
│   ├── daily-prompt.ts          # DAILY_SYSTEM_PROMPT_EN / _ZH, buildDailyUserPrompt
│   ├── llm.ts                   # getLLMClient() lazy init + LLM_MODEL
│   ├── share.ts                 # extractShareQuote(interpretation, locale), fitQuoteForCard
│   ├── share-fonts.ts           # loadShareFonts(locale) — reads TTFs from public/fonts/share
│   ├── push.ts                  # sendToOne / sendToMany (server, web-push)
│   ├── push-client.ts           # probeEnv / subscribeToPush / unsubscribeFromPush (client)
│   ├── pwa.ts                   # isStandalone / isIOS / dismissal flags
│   ├── legal.ts                 # LAST_UPDATED + CONTACT_EMAIL
│   ├── site.ts                  # siteUrl() canonical URL resolver
│   ├── db/
│   │   ├── readings.ts          # createReading, finalizeReading, retellReading, insertMessage,
│   │   │                        # listReadings, getReading, listMessages
│   │   └── daily.ts             # todayUtcDate(), getDailyCard, getLatestDailyCard
│   └── supabase/
│       ├── client.ts            # createBrowserClient (client components)
│       ├── server.ts            # createServerClient with cookies() (route handlers)
│       ├── session.ts           # updateSession(request) — used by proxy.ts for cookie refresh
│       └── admin.ts             # createAdminClient — service-role, bypass RLS. Server only!
│
├── proxy.ts                     # Next 16's middleware rename. Calls updateSession on every req.
├── supabase/migrations/
│   ├── 001_initial_schema.sql   # readings + messages + RLS
│   ├── 002_daily_cards.sql      # daily_cards + public-select RLS
│   └── 003_push_subscriptions.sql  # push_subscriptions + per-user RLS
├── scripts/
│   └── prepare-share-fonts.mjs  # wawoff2 → TTF. Run once after bumping @fontsource.
├── public/
│   ├── sw.js                    # service worker (push + fetch + notificationclick)
│   ├── manifest.webmanifest     # generated from app/manifest.ts
│   └── fonts/share/             # pre-decompressed TTFs for Satori:
│                                #   alegreya-regular.ttf, alegreya-italic.ttf,
│                                #   noto-serif-sc-regular.ttf
├── vercel.json                  # cron schedule
└── AGENTS.md / CLAUDE.md        # WARNING: "This is NOT the Next.js you know" — Next 16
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

### Auth
Supabase-managed `auth.users`. Anonymous sign-in is **enabled** in project settings (users had to toggle it manually; don't disable).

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

### Luna's voice (this is the product)
The prompts in `lib/luna-prompt.ts` and `lib/daily-prompt.ts` are the main quality lever. They've been iterated hard. Do not casually relax them. Key rules:

- Warm but not saccharine; direct but not cold; "a friend five years older who has seen some things".
- Zero spiritual-industrial-complex language: no "energy / vibration / higher self / divine feminine / ascension / manifestation / sacred journey / universe conspiring".
- No oracle-speak: no "the cards are telling me…" or "your higher self knows…".
- Interpretation is a mirror, not a forecast. Never "you will" or "this will happen".
- Always ends with `Tonight's nudge:` / `今晚的一点建议：` + one specific physical-or-linguistic action.
- **Chinese Luna is NOT a translation of English Luna** — the ZH prompt has its own explicit "anti-translation-speak" rules with concrete bad-pattern examples. Adding new Luna copy in Chinese: check existing ZH prompt first, don't translate from EN.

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

## 11. Pending / post-launch work

The product is live and functional but these are the realistic next items:

### Near-term (should do this week)
- **Swap Supabase SMTP**. Default SMTP is limited to 2 mails/hour and can only deliver to whitelisted addresses. Before any marketing: configure **Resend** (free tier 3000/mo) as custom SMTP in Supabase Auth settings. Owner has domain `mynoctua.com`, can set up DKIM/SPF in Porkbun.
- **Real contact email**. `lib/legal.ts` has `CONTACT_EMAIL = "hello@noctua.app"` as placeholder. Replace with owner's actual address.
- **Smoke tests on iPhone + Android** after the recent iOS safe-area fix (PR #9). Specifically verify push subscription on iOS 16.4+ PWA installed to home screen — that's the one path we never validated on a real device.

### Medium-term (Week 4 dev plan items still pending)
- **Paywall (Day 22-23 of `noctua-dev-plan.md`)**. Spec: $6.99/mo, first reading free, paywall on 2nd reading. Provider undecided — Stripe Checkout is simpler than RevenueCat for web. DB table `subscriptions` tbd. Entitlements check wraps `createReading` in `lib/db/readings.ts`.
- **Cold-start content (Day 28)**. Three TikTok scripts, one Reddit r/tarot intro post. Content is the growth channel.
- **Daily reads performance**. `/api/cron/daily` takes ~30s for two LLM calls. Fine, but single-user experience might benefit from prompt caching once traffic justifies it.

### Long-term (explicitly out of MVP scope per dev plan)
- Full 78-card deck (minor arcana)
- Star chart
- Multiple personas besides Luna
- Native iOS app
- Annual subscription tier
- Real-time astrologer chat

### Known soft issues
- **iOS Web Push** only works after adding to home screen + 16.4+. `PushToggle` handles this with a "add to home screen first" note, but **we've never actually seen a real push land on a real iPhone**. Worth validating.
- **Some card glyphs** (♋ ♈ ♃) default to emoji presentation. Fixed with `\uFE0E` variation selector in `TarotCard.tsx`. If a new card with a similar codepoint goes in and doesn't have that handling, it'll render as a purple emoji sticker.
- **No error observability beyond PostHog + console**. Sentry is worth adding once there are real users.
- **Magic-link email delivery** untested end-to-end on production — default Supabase SMTP may or may not actually land with the owner. First smoke test on launch day should include this path.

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

---

## 14. Things Claude should always do in this repo

1. **Read `AGENTS.md` + `node_modules/next/dist/docs/` for any Next.js API** before writing it, because Next 16 has breaking changes from Claude's training data.
2. **Honor the privacy rule** in `lib/analytics.ts`. No content text in events. Ever.
3. **Preserve Luna's voice**. The prompt rules in `lib/luna-prompt.ts` are hard-won. Don't paraphrase them.
4. **Build passes before push**. `pnpm run build` is the gate — it catches TS strict-mode issues that `pnpm dev` hides.
5. **PR body discipline**. Summary / What ships / Reviewer notes / Test plan. Keep it.
6. **Respond in Chinese** unless writing code/commits/PRs.
7. **Ask before doing risky/irreversible things**: DB migrations, domain changes, env rotations, force-pushes. User is collaborative; confirmation is cheap.

---

*End of snapshot. Good luck.*
