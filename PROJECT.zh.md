# Noctua — 项目快照（中文版）

> 接手项目就先读这份。
> 最后更新：**2026-04-18**（MVP 上线冲刺收尾）
> 英文版在同目录 `PROJECT.md`。产品规划相关文档在 `/opc/`：`tarot-ai-prd.md`（产品愿景）、`noctua-dev-plan.md`（4 周开发计划 + 进度）、`.impeccable.md`（设计方向）、`FINAL-PRD.md` / `FINAL-TECH-DOC.md`（前期规划）。

---

## 1. Noctua 是什么（60 秒版）

一个面向"深夜让你睡不着的问题"的 AI 塔罗师。移动优先的 PWA，不做原生 app。核心流程：

1. 用户用自己的话写一个问题（没有模板）。
2. 抽三张大阿卡纳（过去 / 当下 / 未来，30% 概率逆位）。
3. **露娜 Luna** —— 塔罗师人设 —— 流式回复 180-260 字的信件式解读，最后一句以 "Tonight's nudge: [一个具体小行动]" 收尾。不预测未来，不神棍话术，读起来像"一个比你大五岁、见过一些事的朋友，不是心理医生，也不是神婆"。
4. 用户可以继续追问，露娜保持同一种口吻。

品牌方向 = "天黑以后 / 安静的书房"。深色墨水背景、琥珀色点缀、衬线编辑感字体（Redaction 做标题、Alegreya 做正文、LXGW WenKai 做中文手写）。整个体验像是某个傍晚有人在你门缝下塞了一张纸条，不是一个聊天机器人。

主力市场：中英双语从第一天起。露娜有一套独立的中文 system prompt，她的中文不是翻译腔。

---

## 2. 线上地址 + 各类账号

| 项目 | 在哪儿 |
| --- | --- |
| 生产环境 | **https://mynoctua.com**（部署在 Vercel） |
| GitHub | **https://github.com/ZhangHaoQ/noctua**（owner: `ZhangHaoQ`） |
| Supabase 项目 | `xrpkxcbhsbcxysielnrc` — https://supabase.com/dashboard/project/xrpkxcbhsbcxysielnrc |
| PostHog 项目 | key `phc_sWaTYRQsyYeJ8aGaRB4CBLgoTuDtzXcuJi7PnsbGhtYn`（US cloud） |
| LLM 服务 | LiteLLM 代理 `https://litellm.westlake.ink`，模型 `minimax-m2.7`（可改，见 `LITELLM_MODEL` 环境变量） |
| 域名 | `mynoctua.com`（`noctua.app / .ai / .cc / .chat` 都被别人抢了） |

所有者是 `@ZhangHaoQ`。Vercel / Supabase / PostHog / LiteLLM / Porkbun 域名注册商都绑定在同一个 GitHub / email 身份。

---

## 3. 技术栈

- **框架**：Next.js **16.2.4**（**App Router + Turbopack**）。重要：Next 16 有很多从早期版本破坏性变更的 API，仓库根目录 `AGENTS.md` 特别写了这事。最典型的例子：`middleware.ts` **被重命名成 `proxy.ts`**（导出 `proxy` 函数而不是 `middleware`）。我们用的 App Router 文件约定包括 `metadata`、`opengraph-image.tsx`、`manifest.ts`、`robots.ts`、`sitemap.ts`、`not-found.tsx`、`error.tsx`。
- **React**：19.2
- **TypeScript**：严格模式，5.9+
- **样式**：Tailwind v4，通过 `globals.css` 里 `@import "tailwindcss"` 引入。自定义 class 像 `.letter-body` / `.legal-doc` / `.btn-ink` 都直接写在 `globals.css` 里。
- **数据库 + 登录**：Supabase（Postgres + RLS + 匿名登录 + 邮件 magic link 升级）
- **LLM**：OpenAI SDK 连到 LiteLLM 代理（流式 completion）
- **分析**：`posthog-js` 客户端 SDK，自定义类型化 EventMap（`lib/analytics.ts`）
- **Web Push**：服务端 `web-push`，VAPID + service worker
- **图像 / OG 图**：`next/og`（Satori）—— 塔罗牌面、分享卡、OG 预览图全走它
- **字体**：UI 用 Google Fonts + LXGW WenKai CDN；Satori 用的 TTF subset 放在 `public/fonts/share/`（Satori 不认 WOFF2）
- **动画**：`motion`（前身 Framer Motion）
- **包管理**：pnpm。仓库自己的 `package.json` + `pnpm-lock.yaml` 在 `noctua/` 目录下，**不是**上级 `/opc` 目录

---

## 4. 功能状态（当前在生产跑着的东西）

对标 `noctua-dev-plan.md`。下面全部都已经合并到 `main` 并在 mynoctua.com 线上跑。

### ✅ 核心占卜流程
- **首页** `/`：悬浮卡片（idle float 动画）+ 露娜的一封信（drop cap 首字母下沉）+ 今夜的牌引流到 `/daily` + 最终 CTA。全部文案中英双语，中文是自然中文不是翻译腔。
- **占卜输入** `/reading/new`：问题输入框 + 3 个示例 chip。3 阶段转场：shuffle（1.6s 洗牌动画）→ reveal（三张牌依次翻开约 3s）→ reading（流式写入）。
- **露娜流式解读** `/api/reading`：匿名优先的 auth 授权、中英独立 system prompt。等待态：三个琥珀色呼吸点 + 类似炉石传说的循环 flavor 文案（每种语言 7 条）。
- **追问聊天** `/api/chat`：露娜保持同一声音，不重复结尾的 "Tonight's nudge"。turn index 进埋点。
- **Retell 重讲**：用户读完后切语言，会出现"让露娜用 [新语言] 重讲一遍"按钮，**保留原三张牌**只换语言重生成解读。
- **手写信风格**：中文正文用 LXGW WenKai，英文用 Alegreya italic。中文首字下沉用 Ma Shan Zheng，英文用 Redaction。

### ✅ 持久化 + 历史
- Supabase Postgres。默认匿名 session；邮件 magic link 升级后通过 `auth.updateUser({email})` 保留全部历史记录（不会丢）。
- 表：`readings`（问题、牌阵、解读、语言、状态）、`messages`（追问）、`daily_cards`（cron 生成）、`push_subscriptions`（每设备一条）。
- RLS：除了 `daily_cards` 公开可读，其他全部"只能读/写自己的"。
- `/readings` 历史列表页 + `/readings/[id]` 详情页。详情页只读 —— 三张牌已翻开、开场解读 + 追问完整回放，用和实时流程一样的排版。

### ✅ 22 张大阿卡纳
全 22 张有中英文名、正位 + 逆位各 3 个关键词（两种语言）、罗马数字、一个几何 glyph 符号。30% 逆位概率。见 `lib/tarot.ts`。（小阿卡纳 56 张**刻意不做**在 MVP 里。）

### ✅ i18n（EN + ZH）
`lib/i18n.ts` 里类型化字典 + `TKey` 联合类型，`t(key)` 编译期抓 typo。`LocaleProvider` 读 localStorage + `navigator.language`，翻转 `<html lang>`，CSS 根据这个标签自动换字体 token。`LocaleSwitcher` 下拉出现在每个 header。中文露娜的 prompt 住在 `lib/luna-prompt.ts` 和 `lib/daily-prompt.ts` 里 —— **是独立 prompt，不是翻译**。

### ✅ 每日一牌
- 表 `daily_cards (date PK, card_id, reversed, interp_en, interp_zh)`。
- Vercel Cron `GET /api/cron/daily` 每天 **16:05 UTC**（= 北京 00:05）随机抽一张大阿卡纳（排除昨天的），用 `lib/daily-prompt.ts` 并发生成中英两份解读然后 upsert 进表。鉴权：`Authorization: Bearer $CRON_SECRET`。`?force=1` 可以重生成覆盖。
- 公开页 `/daily`：卡片 + 露娜的单段文字。当 DB 空的时候（全新部署 / cron 还没跑）会降级到按 day-of-year 挑一张确定性卡，显示"安静的版本——今晚没有附言，只有这张牌"。

### ✅ Web Push
- 表 `push_subscriptions (endpoint UNIQUE, p256dh, auth, locale, user_agent)`。
- `lib/push.ts` 封装 `web-push`：`sendToOne` 返回 typed `ok | gone | error`；`sendToMany` 每 50 个并发一批。
- `lib/push-client.ts` 管授权流程：permission → SW ready → `pushManager.subscribe` → POST `/api/push/subscribe`。
- `components/PushToggle.tsx` 在 `/daily`。5 种渲染分支：不支持 / iOS 没装主屏 / 权限 denied / 已订阅 / 默认。**绝不自动弹**。
- Vercel Cron `GET /api/cron/push-daily` 每天 **16:15 UTC**（daily cron 后 10 分钟）群发今天的牌。死 endpoint（404/410）会从表里清掉。
- Service worker：`public/sw.js` —— 处理 `push` + `notificationclick`、document 请求 network-first 配 `/offline` 兜底，不拦 `/api/` 或 `/auth/` 流量。

### ✅ 分享卡
- `GET /api/share/[id]/og` —— 走 RLS 检查只有 reading owner 能生成的 1080×1920 PNG。用 `next/og` + 本地字体（Alegreya italic + Noto Serif SC subset，`@fontsource` WOFF2 通过 `scripts/prepare-share-fonts.mjs` 预解压成 TTF）。
- 模板：kicker + 日期、三张小牌（逆位用徽章标记，**不整张旋转 180°**——倒着的字没法看）、居中的露娜 nudge 引用、底部 `✦ noctua` 字样。
- `components/ShareSheet.tsx` —— 底部弹出，preview + Download + `navigator.share`（支持的平台优先发 files，失败则降到 text 或单纯下载）。占卜完成页和 `/readings/[id]` 都接了。

### ✅ PWA
- `app/manifest.ts`（生成 `/manifest.webmanifest`）、`app/icon.tsx`（动态 PNG 图标：32 / 192 / 512 / 512-maskable）、`app/apple-icon.tsx`（180×180 iOS 图标）。**图标全部用 SVG path 画**，不依赖字体，所以任何尺寸任何平台都渲染一致。
- `public/sw.js` 最小化离线壳，由 `components/PWAInit.tsx` 只在生产环境注册（dev 逃生舱：`?enable-sw=1` 设 sessionStorage flag）。
- `components/InstallPrompt.tsx` 在用户第一次完成占卜后 4.5 秒弹出。iOS 路径 = 行内步骤说明（没 API）；Android 路径 = `beforeinstallprompt`。
- **Safe-area 修复**（`globals.css`）：body 加了 `env(safe-area-inset-*)` padding，iPhone 刘海不会再盖住 header。

### ✅ 社交 / SEO
- `app/opengraph-image.tsx` —— 1200×630 分享预览图，大字标题 "Three cards. One question. After dark."
- `app/robots.ts` + `app/sitemap.ts` —— 公开页（`/`、`/daily`、`/privacy`、`/terms`）允许索引；`/api/`、`/auth/`、`/readings*`、`/reading/` 禁爬。
- `lib/site.ts` —— 权威 URL 工具（env → Vercel 自动 → 默认）接进 `metadataBase`。

### ✅ 法务
- `/privacy` —— 我们存什么、第三方、用户权利、cookie、未成年。中英双语。
- `/terms` —— 使用条款 + 用户免责（"不算命 / 不是医疗建议 / 不是心理咨询 / 不一定对"）+ 危机热线（中国大陆 / 香港 / 台湾 / 全球）。中英双语。
- 首页 footer 指过去。
- `lib/legal.ts` —— `LAST_UPDATED` + `CONTACT_EMAIL`（当前是 `hello@noctua.app`，**任何正式推广前必须替换**）。

### ✅ 404 + error boundary
- `app/not-found.tsx` —— "That page isn't here. Nothing ominous — just a link that didn't lead anywhere." 中英双语行内（locale provider 不覆盖到这层，没法用 t()）。
- `app/error.tsx` —— 全局错误边界，带 reset 按钮 + digest。

### ✅ 分析（PostHog）
- `lib/analytics.ts` —— 类型化 `EventMap`。加新事件必须改这个文件，这样命名 review + 隐私 review 强制在一个地方发生。
- **顶部硬性隐私规则**：永远不 track 问题文字、露娜回复、追问内容、解读文本。只发 metadata。
- 事件列表：`landing_viewed`、`language_switched`、`reading_started/completed/failed`、`retell_used`、`followup_sent/completed`、`share_opened/downloaded/native/generate_failed`、`signin_started/sent/completed`、`install_prompt_shown/accepted/dismissed`、`push_*`。
- `components/PostHogProvider.tsx` —— 纯副作用（return null），**作为兄弟节点挂到 app 树外**（不包 children），避免 `useSearchParams` 的 Suspense 触发 SSR hydration 错位。管 identify、anon → email 的 alias、App Router 路由切换的 `$pageview`。

---

## 5. 代码地图

```
noctua/
├── app/
│   ├── layout.tsx               # 根 layout。AuthProvider + LocaleProvider + PostHog + PWA init。
│   │                            # metadata: title / OG / twitter / apple-web-app / manifest / robots。
│   ├── page.tsx                 # 首页。Hero card + 露娜信件 + 今夜的牌入口 + 最终 CTA。
│   ├── globals.css              # 全部自定义 CSS。Tailwind v4 @import + .letter-body /
│   │                            # .legal-doc / .btn-ink 等 + body 的 safe-area-inset padding。
│   ├── reading/new/page.tsx     # ~700 行。整套三阶段占卜流程。状态机：
│   │                            # compose / shuffling / revealing / reading，露娜流式写入，
│   │                            # 追问对话，retell 逻辑，埋点都在这里。
│   ├── readings/page.tsx        # 历史列表（需登录）
│   ├── readings/[id]/page.tsx   # 只读详情页
│   ├── daily/page.tsx           # 公开的每日一牌页。daily_cards 表 public SELECT RLS。
│   ├── offline/page.tsx         # SW 离线兜底
│   ├── auth/signin/page.tsx     # 邮箱 magic link 表单
│   ├── auth/callback/route.ts   # exchangeCodeForSession
│   ├── privacy/page.tsx         # 法务 EN + ZH 行内
│   ├── terms/page.tsx           # 法务 + 免责 EN + ZH 行内
│   ├── not-found.tsx            # 自定义 404
│   ├── error.tsx                # 自定义错误边界
│   ├── manifest.ts              # PWA manifest
│   ├── icon.tsx                 # 动态 PNG 图标
│   ├── apple-icon.tsx           # 180×180 iOS 主屏图标
│   ├── opengraph-image.tsx      # 1200×630 站点 OG 预览图
│   ├── robots.ts                # /robots.txt
│   ├── sitemap.ts               # /sitemap.xml
│   └── api/
│       ├── reading/route.ts         # POST — 开场解读流式
│       ├── chat/route.ts            # POST — 追问流式
│       ├── share/[id]/og/route.tsx  # GET — 9:16 分享图
│       ├── push/subscribe/route.ts  # POST — upsert 订阅
│       ├── push/unsubscribe/route.ts
│       └── cron/
│           ├── daily/route.ts        # GET — 生成今日卡（CRON_SECRET bearer）
│           └── push-daily/route.ts   # GET — 群发今日卡
│
├── components/
│   ├── AuthProvider.tsx         # Supabase session + 匿名 bootstrap + signInWithEmail
│   ├── LocaleProvider.tsx       # i18n context、localStorage、<html lang> 同步
│   ├── LocaleSwitcher.tsx       # EN / 中 下拉
│   ├── PostHogProvider.tsx      # 纯副作用（return null）。identify + $pageview。
│   ├── PWAInit.tsx              # 生产注册 /sw.js（dev 加 ?enable-sw=1 也能注册）
│   ├── InstallPrompt.tsx        # 底部弹出，iOS 步骤说明 / Android beforeinstallprompt
│   ├── PushToggle.tsx           # 5 种渲染态；放在 /daily
│   ├── ShareSheet.tsx           # preview + download + navigator.share
│   ├── UserMenu.tsx             # header 头像 / 登录入口
│   ├── Wordmark.tsx             # ✦ noctua
│   └── TarotCard.tsx            # 3D 翻转卡片，带图案背面 + 正面。sm/md/lg 三档尺寸。
│                                # 读 useLocale() 本地化牌名 + 位置标签。
│
├── lib/
│   ├── i18n.ts                  # 类型化字典（EN + ZH）+ WAITING_MESSAGES 数组
│   ├── analytics.ts             # 类型化 EventMap + track() 工具。隐私规则顶部写明。
│   ├── tarot.ts                 # 22 张大阿卡纳数据 + drawThree() + cardName()
│   ├── luna-prompt.ts           # LUNA_SYSTEM_PROMPT_EN / _ZH，chat 模式补丁，
│   │                            # buildReadingPrompt(question, spread, locale)
│   ├── daily-prompt.ts          # DAILY_SYSTEM_PROMPT_EN / _ZH、buildDailyUserPrompt
│   ├── llm.ts                   # getLLMClient() 懒加载 + LLM_MODEL
│   ├── share.ts                 # extractShareQuote / fitQuoteForCard
│   ├── share-fonts.ts           # loadShareFonts(locale) 从 public/fonts/share 读 TTF
│   ├── push.ts                  # sendToOne / sendToMany（服务端 web-push）
│   ├── push-client.ts           # probeEnv / subscribeToPush / unsubscribeFromPush（客户端）
│   ├── pwa.ts                   # isStandalone / isIOS / dismissed 标记
│   ├── legal.ts                 # LAST_UPDATED + CONTACT_EMAIL
│   ├── site.ts                  # siteUrl() 权威 URL 解析
│   ├── db/
│   │   ├── readings.ts          # createReading, finalizeReading, retellReading, insertMessage,
│   │   │                        # listReadings, getReading, listMessages
│   │   └── daily.ts             # todayUtcDate(), getDailyCard, getLatestDailyCard
│   └── supabase/
│       ├── client.ts            # createBrowserClient（客户端组件用）
│       ├── server.ts            # createServerClient 带 cookies()（route handler 用）
│       ├── session.ts           # updateSession(request)，proxy.ts 用来刷 cookie
│       └── admin.ts             # createAdminClient —— service-role，绕过 RLS。仅服务端！
│
├── proxy.ts                     # Next 16 对 middleware 的重命名。每个请求跑 updateSession。
├── supabase/migrations/
│   ├── 001_initial_schema.sql   # readings + messages + RLS
│   ├── 002_daily_cards.sql      # daily_cards + public-select RLS
│   └── 003_push_subscriptions.sql  # push_subscriptions + per-user RLS
├── scripts/
│   └── prepare-share-fonts.mjs  # wawoff2 → TTF。升级 @fontsource 后跑一次。
├── public/
│   ├── sw.js                    # service worker（push + fetch + notificationclick）
│   ├── manifest.webmanifest     # 由 app/manifest.ts 生成
│   └── fonts/share/             # 给 Satori 预解压好的 TTF：
│                                #   alegreya-regular.ttf、alegreya-italic.ttf、
│                                #   noto-serif-sc-regular.ttf
├── vercel.json                  # cron 配置
└── AGENTS.md / CLAUDE.md        # 警告："This is NOT the Next.js you know" —— Next 16
                                 # 破坏性变更。改任何东西前读 node_modules/next/dist/docs/。
```

---

## 6. 数据库 schema

三份迁移文件在 `supabase/migrations/`。全部开了 RLS。

### `readings`
```
id uuid PK, user_id uuid (auth.users FK, ON DELETE CASCADE),
question text, spread jsonb (DrawnCard[]), interpretation text,
locale text DEFAULT 'en',
status text CHECK ('pending'|'complete'|'failed') DEFAULT 'pending',
created_at timestamptz, updated_at timestamptz（trigger 自动更新）
```
RLS：只能 select / insert / update / delete 自己的行（`auth.uid() = user_id`）。

### `messages`
```
id uuid PK, reading_id uuid (readings FK, ON DELETE CASCADE),
role text CHECK ('user'|'assistant'), content text, created_at timestamptz
```
RLS：只有父 reading 的 user_id = auth.uid() 才能访问。

### `daily_cards`
```
date date PK,        -- 每个 UTC 日期一行
card_id text, reversed bool DEFAULT false,
interp_en text, interp_zh text, created_at timestamptz
```
RLS：**公开 SELECT**（`using (true)`）。写入只能由 service role（cron）做。

### `push_subscriptions`
```
id uuid PK, user_id uuid (auth.users FK),
endpoint text UNIQUE, p256dh text, auth text,
locale text DEFAULT 'en', user_agent text NULL, created_at
```
RLS：只能读写自己的。群发 cron 用 service role 全量读。

### 登录系统
Supabase 自管 `auth.users`。**匿名登录在 Supabase 项目设置里是打开状态**（之前需要手动开启，不要关掉）。

---

## 7. 环境变量

都设在 Vercel → 项目 → Settings → Environment Variables，Production + Preview + Development 三勾。本地 `.env.local`（已 gitignore）保持同步。

| 变量 | 用处 | 说明 |
| --- | --- | --- |
| `LITELLM_API_KEY` | 服务端 | LLM 访问 |
| `LITELLM_BASE_URL` | 服务端 | `https://litellm.westlake.ink` |
| `LITELLM_MODEL` | 服务端 | 当前 `minimax-m2.7` —— 不用改代码就能切 |
| `NEXT_PUBLIC_SUPABASE_URL` | 都能读 | `https://xrpkxcbhsbcxysielnrc.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 都能读 | publishable key（`sb_publishable_...`） |
| `SUPABASE_SERVICE_ROLE_KEY` | **仅服务端** | 绕过 RLS。永远不要加 `NEXT_PUBLIC_` 前缀。 |
| `NEXT_PUBLIC_POSTHOG_KEY` | 客户端 | `phc_sWaTYRQsyYeJ8aGaRB4CBLgoTuDtzXcuJi7PnsbGhtYn` |
| `NEXT_PUBLIC_POSTHOG_HOST` | 客户端 | 可选。默认 `https://us.i.posthog.com`。 |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | 客户端 | push 的 `applicationServerKey` |
| `VAPID_PRIVATE_KEY` | **仅服务端** | 给外发 push 消息签名 |
| `VAPID_SUBJECT` | 服务端 | `mailto:hello@mynoctua.com` |
| `CRON_SECRET` | 服务端 | `/api/cron/*` 必须带的 Bearer |
| `NEXT_PUBLIC_SITE_URL` | 都能读 | `https://mynoctua.com`。给 `siteUrl()` + metadataBase 用。 |

**build 阶段坑**：早期版本 `LITELLM_API_KEY` 没在 Vercel 设的时候 build 会挂，因为 OpenAI client 在 route 文件顶层构造就会执行。PR #8 修好了 —— LLM client 懒加载放 `lib/llm.ts`。

---

## 8. 部署 + 发布

1. **推到 `main` → Vercel 自动部署**。Vercel 连了 GitHub，不需要手动 trigger。
2. **DB 迁移**：把 `supabase/migrations/00X_*.sql` 粘到 Supabase SQL Editor。迁移是幂等的（`if not exists`、`drop policy if exists`）。没有自动 migration runner。
3. **Vercel Cron** 配置在仓库根的 `vercel.json`：
   - `/api/cron/daily` → `5 16 * * *`（UTC）
   - `/api/cron/push-daily` → `15 16 * * *`（UTC）
   - 两个都要 `CRON_SECRET` bearer；Vercel 自动加 header。
4. **手动触发 cron**（测试或重摇）：
   ```bash
   curl -H "Authorization: Bearer $CRON_SECRET" https://mynoctua.com/api/cron/daily
   ```
5. **PostHog 事件**页面一加载就开始流进去。Dashboard → Live Events 看实时。

---

## 9. 开发命令

```bash
cd noctua
pnpm install          # 首次装 / 依赖变更后
pnpm dev              # 本地 dev server 在 :3000
pnpm run build        # 生产 build —— 跑 TS 类型检查。推之前必须过！
pnpm run lint         # eslint
```

**本地 preview（Claude Code）**：dev server 由 Preview MCP 工具维持。挂了用 `preview_start` + 名字 `noctua` 重新拉起。主要工具：`preview_eval` / `preview_click` / `preview_screenshot` / `preview_logs` / `preview_network`。

**分支 / PR 规范**（已成型的习惯）：
- 工作分支命名 `feat/<东西>`、`fix/<东西>`、`polish/<东西>`
- Commit message：类似 conventional 但带多段 body 说**为什么**，不只是说做了什么。每次都带 `Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>` trailer。
- PR body：**Summary / What ships / Reviewer notes / Test plan** 四段。owner 会读。
- owner 在 GitHub UI 合并 PR，然后跟 Claude 说"合好了"。

---

## 10. 一些规约和硬规则

### 露娜声音（这是产品本身）
`lib/luna-prompt.ts` 和 `lib/daily-prompt.ts` 里的 prompt 是产品最大的质量杠杆。迭代了很多轮。**不要**随手 paraphrase 或"整理"声音规则。关键规则：

- 温暖但不腻；直接但不冷；"一个比你大五岁、见过一些事的朋友"。
- 零灵修-工业-联合体词汇：不用 "energy / vibration / higher self / divine feminine / ascension / manifestation / sacred journey / universe conspiring"。
- 中文禁词："能量 / 频率 / 高我 / 疗愈 / 显化 / 神圣的旅程 / 宇宙在眷顾 / 跃迁 / 看见你"。
- 不神棍话术：不说 "the cards are telling me…" 或 "your higher self knows…"。
- 塔罗是镜子不是预报。永远不说 "你会……"、"这件事会发生"。
- 结尾固定以 `Tonight's nudge:` / `今晚的一点建议：` 加一个具体的、今晚能做的小动作。
- **中文露娜不是英文的翻译** —— 中文 prompt 有自己独立的"反翻译腔"规则和具体反例。添加中文新文案：先看现有 ZH prompt，不要从 EN 翻译。

### 隐私规则（写在 `lib/analytics.ts` 文件顶部）
- 永远不发问题文字、露娜回复、追问内容、任何用户 free-form 内容到 PostHog 或任何 off-device 的地方。
- 只发 metadata：长度、卡牌 id、时长、语言、布尔值、turn 计数。
- PostHog `autocapture: false` 是刻意为之 —— 手动埋点明确控制。
- 新加事件：改 `lib/analytics.ts` 里的 `EventMap`（这就是那个 chokepoint）。

### i18n 模式
- 所有对用户可见的东西走 `t("key")`（从 `useLocale()`）。
- 法务页**破例** —— 太长的散文放字典会把字典撑爆，直接行内按语言分支写。
- 加 key：更新 `Dict` 类型 + EN 块 + ZH 块，TS 会抓出不一致。
- 字体 token 在 globals.css 里根据 `html[lang="zh"]` 重映射，所以任何用 `var(--font-display)` 的 class 自动拿对应字形。

### Tailwind v4 坑
- `globals.css` 里的自定义 class 会被扫描决定是否打包。分享卡和 OG 图开发时撞过：`.prose-legal` 被 purge 掉了（因为 Tailwind v4 对 `prose-*` 有特殊处理，是老 typography 插件遗留）。改名成 `.legal-doc` 就好。**如果一个自定义 class 神秘地不生效，先去 `.next/dev/static/chunks/app_globals_*.css` 里看它是不是被 purge 了。**

### Satori（next/og）小坑
- 不吃 WOFF2，得 TTF / OTF 字节。`public/fonts/share/` 存预解压的 subset。
- `justify-content: space-between` 在 column flex 下不一定生效 —— 用绝对定位或显式 flex:1 spacer。
- `margin-top: auto` 也不一定生效。
- SVG 里不能用 React Fragment，要包 `<g>`。
- Weight 类型必须是字面 union `100|200|…|900`，不能是 `number`（在 `lib/share-fonts.ts` 里有 `FontWeight` 类型定义）。
- U+2600+ 符号（星座、炼金）body 字体里没有。改用 SVG path 画。

### iOS 状态栏遮挡修复
`globals.css` 的 body 有 `padding: env(safe-area-inset-*)`。**如果哪天移掉这个**，iPhone 刘海屏下 PWA standalone 模式 header 会被状态栏盖住。别动。

### React hydration
`PostHogTelemetry` 作为 app 树的**兄弟节点**挂在 layout 里（不包 children）。理由：它用 `useSearchParams`，这个 hook 需要 Suspense 边界；包 children 会让 SSR 把整个页面 suspend 掉，导致 hydration mismatch。

---

## 11. 待办 / 上线后的工作

产品已经可用了，下面是还没完成的现实 next steps：

### 近期（这周该做）
- **换 Supabase SMTP**。默认 SMTP 限每小时 2 封 + 只能发到白名单邮箱。任何营销之前：在 Supabase Auth 设置里配 **Resend**（免费档 3000/月）做自定义 SMTP。owner 有 `mynoctua.com`，在 Porkbun 配 DKIM/SPF。
- **真实 contact email**。`lib/legal.ts` 里 `CONTACT_EMAIL = "hello@noctua.app"` 是 placeholder。替换成 owner 真实邮箱。
- **iPhone + Android 真机 smoke test**，特别是 iOS 16.4+ PWA 装到主屏后的 push 接收路径 —— 这是唯一还没在真机完整跑通的链路。

### 中期（`noctua-dev-plan.md` Week 4 未完成项）
- **Paywall（Day 22-23）**。规格：$6.99/月，第一次占卜免费，第 2 次触发 paywall。Provider 还没定 —— Stripe Checkout 对 web 比 RevenueCat 简单。DB 表 `subscriptions` 待建。在 `lib/db/readings.ts` 的 `createReading` 外包一层权限检查。
- **冷启动内容（Day 28）**。3 条 TikTok 脚本 + 一篇 Reddit r/tarot 首帖。内容就是增长渠道。
- **每日 cron 性能**。`/api/cron/daily` 跑两次 LLM 花 ~30 秒。能用，流量起来再考虑 prompt cache。

### 长期（MVP 明确砍掉，按 dev plan）
- 完整 78 张（小阿卡纳）
- 星盘功能
- 露娜之外的多人格
- 原生 iOS app
- 年订阅
- 真人占星师连线

### 已知软问题
- **iOS Web Push** 必须先加到主屏 + 16.4+ 才能用。`PushToggle` 有"先加到主屏"提示文案，但**真机上真的收到 push 从未验证过**。值得测一次。
- **某些牌的 glyph**（♋ ♈ ♃）系统默认渲染成彩色 emoji。`TarotCard.tsx` 用 `\uFE0E` variation selector 修了。如果以后加的新牌有类似码点但没这个处理，会以紫色 emoji 贴纸出现。
- **错误观测除了 PostHog + console 什么都没**。有真用户之后接个 Sentry 值得。
- **Magic link 邮件发送**从没在生产端到端跑过 —— 默认 Supabase SMTP 可能根本发不到。第一天 smoke test 要包含这条路径。

---

## 12. owner 的协作风格

（给新的 Claude 会话 —— 省得重新摸索。）

- **中文回复**，但代码 + commit message + PR body 用英文。owner 中间会用中文批注。
- **简洁具体**。owner 软件工程背景，想听"我做了什么为什么"，不想听"让我解释下 Provider 是什么"。说"继续"或"开始吧"就是让你做事，别再提问。
- **诚实 > 迎合**。一个方案有坑就用具体数字讲出来。owner 决定"用 Vercel 不自建"就是因为 tradeoff 被摊开讲清楚了。
- **PR-based 流程**。每次改动走分支 + PR 让 owner 合。别直接推 main，别 force-push，别改已合并的 commit。
- **owner 会部署但不是运维专家**。让他做 ops 步骤时一步步讲"去这个 URL → 点这个按钮 → 粘这个值"。不要假设他懂 SMTP / Vercel / cron spec 直到他显示他懂。
- **PR body**：owner 会读。按既定结构写（Summary / What ships / Reviewer notes / Test plan）。
- **记忆系统**：自动记忆开在 `/Users/zhanghaoqing/.claude/projects/-Users-zhanghaoqing-dev-opc/memory/`。按系统 prompt 里的记忆规则引用或写入。

---

## 13. 事故日志（让你快速 pattern-match）

这些坑踩过，你看一眼知道形状以后能第一时间认出来：

- **`header.begin` / `header.back` 挤满 header** —— 两个都删了。wordmark 可点回家；主 CTA 放 hero 区。
- **下拉里字体显示成白框（tofu）** —— Tailwind 把 `.prose-legal` purge 了，因为跟 typography 插件 `prose-*` 前缀撞。改名 `.legal-doc`。模式：自定义 class 不生效先看 compiled CSS；可能要避开保留前缀。
- **Supabase 匿名登录默认关着** —— owner 要去 Auth → Providers 手动开。第一次配置的坑。
- **Vercel build "Missing credentials" 报错** —— `new OpenAI()` 在 route 文件顶层构造，build 时页面数据收集阶段执行就炸。修复方法：懒加载放 `lib/llm.ts`。模式：永远不要在 route 文件顶层构造 LLM / 第三方 client，都要懒加载。
- **TS 5.7 的 `Uint8Array<ArrayBufferLike>` 跟 `PushManager.applicationServerKey` 不兼容** —— 修复：用 `new Uint8Array(new ArrayBuffer(n))` 构造 + 显式标注返回类型 `Uint8Array<ArrayBuffer>`。
- **Satori `weight: number` 被拒** —— Satori 把 weight 类型定成字面 union。在 `share-fonts.ts` 里镜像一个 `FontWeight` 类型。
- **iOS PWA header 被状态栏盖住** —— 缺 body 上的 `env(safe-area-inset-*)`。加上 padding。重点：`body::before/after` 浮层保持 edge-to-edge，因为它们是 `position: fixed` 到 viewport 的。
- **分享卡逆位牌显示成倒着的文字** —— 改成在卡片下面加小徽章，不是把卡 rotate 180°。
- **OG 图 `space-between` / `margin-top: auto` 被 Satori 忽略** —— 改成绝对定位 + 显式 `top: Npx`。
- **pnpm 把依赖装到 `/opc/package.json`**（上级目录，没有 repo）—— 永远在 `noctua/` 里跑 `pnpm add`。如果再发生，删掉 `/opc/package.json` + `/opc/pnpm-lock.yaml` 重新在正确 cwd add。
- **PostHogProvider 造成 hydration mismatch** —— `useSearchParams` 包 Suspense 再包 children 会让 SSR 把整页 suspend 掉。修复：让 `PostHogTelemetry` 做 null-render 的兄弟节点，不包 children。
- **Fast Refresh 有时状态不 sync** —— 偶尔影响 auth / locale 行为。硬刷新修。某个改动"应该生效但没生效"时试 cache-busting query。

---

## 14. 在这个仓库里 Claude 永远该做的事

1. **改任何 Next.js API 之前先读 `AGENTS.md` + `node_modules/next/dist/docs/`**，因为 Next 16 有破坏性变更，跟训练数据不一致。
2. **守住 `lib/analytics.ts` 里的隐私规则**。事件里永远不带内容文字。永远。
3. **守住露娜声音**。`lib/luna-prompt.ts` 里的规则是打出来的，不要 paraphrase。
4. **推之前 build 必须过**。`pnpm run build` 是闸门 —— 它会抓 `pnpm dev` 不抓的 TS strict 错。
5. **PR body 纪律**。Summary / What ships / Reviewer notes / Test plan，保持住。
6. **中文回复**除非是写代码 / commit / PR body。
7. **有风险 / 不可逆的操作先问**：DB 迁移、域名改动、env 轮换、force-push。owner 配合，确认几乎零成本。

---

*快照结束。祝你接手顺利。*
