# Noctua — 项目快照（中文版）

> 接手项目就先读这份。
> 最后更新：**2026-04-19**（companion-v1 上线 —— chat surface + 每日配额 + Pro 等候名单，美术方向定了）
> 英文版在同目录 `PROJECT.md`。产品规划相关文档在 `/opc/`：`tarot-ai-prd.md`（产品愿景）、`noctua-dev-plan.md`（4 周开发计划 + 进度）、`.impeccable.md`（设计方向）、`FINAL-PRD.md` / `FINAL-TECH-DOC.md`（前期规划）。

---

## 1. Noctua 是什么（60 秒版）

**占卜 + 深夜陪伴** 的 AI 产品，对着"深夜里让你睡不着的问题"。移动优先的 PWA，native app 之后再做。两个互相承接的 surface：

**占卜**（`/reading/new`）：
1. 用户用自己的话写一个问题（没有模板）。
2. 抽三张大阿卡纳（过去 / 当下 / 未来，30% 概率逆位）。
3. **露娜 Luna** —— 塔罗师人设 —— 流式回复 180-260 字的信件式解读，最后一句以 "Tonight's nudge: [一个具体小行动]" 收尾。不预测未来，不神棍话术，读起来像"一个比你大五岁、见过一些事的朋友，不是心理医生，也不是神婆"。
4. 占卜结束后底部有 "**和露娜继续聊 →**" CTA，丝滑接进 chat。

**聊天**（`/chat`）：
1. Gated：用户必须先和露娜完成过至少一次占卜。
2. 空 thread 就是空的 —— 露娜等你先说话，没有 AI 开场白（试过两版，minimax 总是说"回来了"这种不合情境的重逢语气，干脆砍掉）。
3. 用户每发一条消息，服务端会把最近一次已完成的占卜（问题 + 三张牌 + 解读全文）拼成 bridge system message 注入进去 —— 露娜自带上下文，不用客户端多做什么。bridge header 会根据距离读的时间远近自动换措辞（<10 分钟 = "刚刚一起做过"，否则 = "大概 X 前"）。
4. `chat` 模式的 prompt 是独立的：iMessage 节奏的短回复（30-80 字为主），会读对方状态（长回短回、连续 3 条短回 → 退一步）。

品牌方向 = "天黑以后 / 安静的书房"。深色墨水背景、琥珀色点缀、衬线编辑感字体（Redaction 做标题、Alegreya 做正文、LXGW WenKai 做中文手写）。整个体验像是某个傍晚有人在你门缝下塞了一张纸条，不是一个聊天机器人。

主力市场：**出海**，中英双语从第一天起。露娜有一套独立的中文 system prompt，她的中文不是翻译腔。**中国大陆明确不做**（不做微信 OAuth、不做 ICP 备案、不做支付宝/微信支付）。

**软付费（soft paywall，已上线）**：每个用户每天 3 次占卜 + 30 条 chat。任何一个墙撞到，弹窗收邮箱进 **Noctua Pro 等候名单** —— 真开付费那天的首批用户就来自这里。点"先解锁"按钮本身就是付费意愿 signal，PostHog 记着。

**Character-as-skin（未来方向）**：目前只有露娜一个角色在线。第二个角色 **Kai**（22 岁犀利直男塔罗师）已经在 DB 里埋好了但标为 inactive。等 Kai 上线的时候，他有自己独立的牌面美术、页面配色、声音 prompt —— 像 LoL 换皮肤那样切换整个视觉世界，而不是换个名字在同一副壳上面重来。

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
- **首页** `/`：悬浮卡片（idle float 22px / 4.5s），slogan "三张牌。一个问题。就现在。"（早先的"天黑以后"读起来像机翻，最后一拍换成祈使语气"就现在"救回中文节奏），露娜第一人称写的那封信直接接在 slogan 下面（2026-04-19 文案重写时把下面独立的"露娜写的几句"section 砍了 —— 一个 Luna 口吻，只在一个地方出现），今夜的牌 teaser 引流到 `/daily`，最终 CTA "问问露娜" → `/chat`。全部文案中英双语，中文过了多轮迭代去掉翻译腔 + 反神棍说教。
- **占卜输入** `/reading/new`：问题输入框 + 3 个示例 chip。3 阶段转场：shuffle（1.6s 洗牌动画）→ reveal（三张牌依次翻开约 3s）→ reading（流式写入）。输入框顶部有每日配额计数器（"今晚 · 剩 X/3"），X=1 时换成琥珀色"最后一次。认真想想你要问什么。"制造稀缺感。
- **露娜流式解读** `/api/reading`：匿名优先的 auth 授权、中英独立 system prompt，`max_tokens: 800`。等待态：三个琥珀色呼吸点 + 类似炉石传说的循环 flavor 文案（每种语言 7 条）。解读结束后底部干净的 CTA 排：**和露娜继续聊**（→ `/chat`）+ share + 就到这儿。
- **Retell 重讲**：用户读完后切语言，会出现"让露娜用 [新语言] 重讲一遍"按钮，**保留原三张牌**只换语言重生成解读。
- **手写信风格**：中文正文用 LXGW WenKai，英文用 Alegreya italic。中文首字下沉用 Ma Shan Zheng，英文用 Redaction。

### ✅ 自由聊天（`/chat`）—— companion-v1
- **Gate**：用户必须和这个角色至少完成过一次占卜；否则展示 gate 屏 "Luna hasn't read for you yet" 引流去 `/reading/new`。
- **没有开场白**：空 thread 就是空的。试过两版服务端生成开场（Path 1 "刚做完占卜" + Path 2 "隔了一段时间"），即使写了硬负向 prompt，minimax 还是会开口就是"回来了"这种重逢语气。砍掉反而更好。
- **每条消息都带 bridge context**：`/api/chat/free` 拉最近一次 `status=complete` 的占卜（问题 + 三张牌完整 + 解读原文）拼成 system message 塞在角色 prompt 下面。Time-aware：< 10 分钟 = "刚刚一起做过"，否则 = "大概 X 前"。Bridge 里有一行硬警告 `**这次一共抽了 3 张牌（不是 2 张，不是 4 张）**`，因为 minimax 在原始措辞下会幻觉成"那两张牌"。
- **持久化**：`chat_messages` 表（RLS own-rows）。打开页面时加载历史，每条用户/助手消息都持久化。发给 LLM 的 history 截最后 40 轮（DB 保留全部，但不把全部塞 LLM）。
- **UI**：两侧都有气泡（用户侧琥珀，Luna 侧 paper 色 + line border），window 级滚动 + sticky 输入栏（内部 overflow 需要高度锁死的父级，当前 layout 没给），三个呼吸点加载动画（不循环 flavor 文字 —— 那是占卜页的专属），发送按钮旁边小小的"清空"link（只有有历史时显示，带 `window.confirm`）。

### ✅ 角色注册表 Character registry
- **Sprint 1（2026-04-18）模式替换**：把单人设的 `lib/luna-prompt.ts` + `lib/daily-prompt.ts` 换成 `lib/characters/` 下的 registry。每个角色有 `{ id, personaDoc, prompts: Record<PromptMode, Record<Locale, string>>, nameFor(locale) }`。`PromptMode` = `"reading" | "followup" | "chat" | "daily"`。`systemPromptFor(characterId, mode, locale)` 拿正确的那一格 prompt。
- **DB**（migration 004）：`characters`（id、显示名、tagline、头像 URL、主题色、is_active、sort_order）+ `user_character_state`（每用户每角色的 flag + 计数器）。`readings.character_id` 加了列，默认 `'luna'`，历史数据 backfill 成 `'luna'`。
- **露娜** 在线，中英四种模式的 prompt 都写好了。**Kai** 在 DB 里占位但 `is_active=false`，prompt 只有占位字符串 —— Sprint 3 再填。
- **旧的 `/api/chat` 路由**（reading followup，和 `/api/chat/free` 不是一回事）在 2026-04-19 删了 —— Sprint 2 把占卜页的 in-page followup UI 砍了之后，这条路由就没人调了。

### ✅ 每用户每日配额 + Pro 等候名单（软付费）
- **两个用户可见的天花板**：3 次占卜/天、30 条 chat（用户消息数）/天，按 `(user, character, UTC 当天)` 算。常量在 `lib/db/quota.ts`。
- **看不见的成本兜底**：`usage_daily` 表（migration 006）按用户按天记真实 LLM token 数。默认 30 000/天，用户永远看不到这个数字。正常用户先撞 turn/reading 墙；token 墙只对异常用户（刷 2000 字长消息的）触发。token 数从 LLM 的 `stream_options.include_usage` 拿；拿不到就按字符数 fallback。
- **数据源是源表**（`readings`、`chat_messages`）—— 不另建 counter 表免得漂移。DB 出错时 fail-closed（算作已满）避免白白送免费机会。
- **服务端强制**：`hasReadingQuota` / `hasChatQuota` 在 LLM 调用前判，所有 429 都返 `"quota-exceeded"` body 字符串，UI 不区分 turn 墙还是 token 墙。
- **UI**：reading 和 chat 页的输入框上方显示 "今晚 · 剩 X/3" / "今晚 · X/30"。撞墙弹出 `<QuotaModal>` —— 三段式弹窗：
  1. 墙提示：*"今晚的三次读完了。/ 今晚聊到这儿了。"* + 两个按钮：明天再来 / 先解锁 →
  2. 等候名单邮箱捕获：*"Noctua Pro 快上线了。留个邮箱，上线通知你，第一个月 50% off。"*
  3. 提交完成确认。
- **邮箱进 `waitlist_pro`**（migration 007），带 `surface` 字段（`reading` / `chat`）知道是哪面墙导致的 signup。`lower(email)` 唯一索引；重复提交幂等。
- **为什么是软付费不是真付费**：Stripe 集成还没做。付费基础设施 1-2 周工作量，在没有信号之前不值得前置投入。"先解锁"点击 + 邮箱提交是免费的付费意愿调研；真开 Pro 那天，这些用户就是首批付费种子。

### ✅ Auth 兜底（2026-04-19）
- **过期会话修复**：浏览器 tab 放着 1 小时+ 没动，Supabase 的 in-tab auto-refresh 计时器会错过，session 还在 cookie 里但每个 API 调用都 401。UI 不知道，静默降级：`/chat` 永远显示 gate 屏（即使用户有 readings），因为 `hasCompletedReading` 401 了 fall through 到 `return false`。
- 修在 `AuthProvider.tsx` 的 `bootstrap()`：检查 `session.expires_at` 距离现在是不是还有 60 秒余量。不够就 `refreshSession()`；refresh 也挂了（refresh_token 死透）就 `signOut()` 掉落到匿名重签。用户任何一次打开页面都能自愈，不用自己清 cookie。
- 顺手：`hasCompletedReading` 以前用 `select(count: "exact", head: true)` 在某些 RLS + 过期会话组合下会被 abort（ERR_ABORTED）。换成 `select("id").limit(1)` 存在性查询更稳。错误日志也统一成单行字符串（`code=X message=Y details=Z hint=W`），因为有些日志管道把对象 serialize 成 `"[object Object]"`。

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
- 事件列表：`landing_viewed`、`language_switched`、`reading_started/completed/failed`、`retell_used`、`followup_sent/completed`、`share_opened/downloaded/native/generate_failed`、`signin_started/sent/completed`、`install_prompt_shown/accepted/dismissed`、`push_*`、`chat_opened/gated/message_sent/reply_completed`、`quota_reached`（surface: reading|chat）、`waitlist_pro_opened/submitted`。
- `components/PostHogProvider.tsx` —— 纯副作用（return null），**作为兄弟节点挂到 app 树外**（不包 children），避免 `useSearchParams` 的 Suspense 触发 SSR hydration 错位。管 identify、anon → email 的 alias、App Router 路由切换的 `$pageview`。

---

## 5. 代码地图

```
noctua/
├── app/
│   ├── layout.tsx               # 根 layout。AuthProvider + LocaleProvider + PostHog + PWA init。
│   ├── page.tsx                 # 首页。Hero card（card-float 动画 22px/4.5s）+ slogan +
│   │                            # 露娜第一人称信 + 今夜的牌 + 最终 CTA。
│   ├── globals.css              # Tailwind v4 @import + .letter-body / .legal-doc / .btn-ink /
│   │                            # .journal-input + body 的 safe-area-inset padding。
│   ├── reading/new/page.tsx     # 占卜流程。三阶段状态机（compose → shuffling → revealing →
│   │                            # reading）。每日配额计数器 + QuotaModal 接入。完成后底部
│   │                            # CTA 排：继续聊 → /chat + share + 就到这儿。
│   ├── readings/page.tsx        # 历史列表（需登录）
│   ├── readings/[id]/page.tsx   # 只读详情页
│   ├── chat/page.tsx            # /chat —— 自由聊天。gated on completed reading。空 thread
│   │                            # 就是空的。气泡 UI、sticky composer、三点加载、清空按钮、
│   │                            # 配额计数器、QuotaModal。
│   ├── daily/page.tsx           # 公开的每日一牌页
│   ├── offline/page.tsx         # SW 离线兜底
│   ├── auth/signin/page.tsx / auth/callback/route.ts
│   ├── privacy/page.tsx / terms/page.tsx
│   ├── not-found.tsx / error.tsx
│   ├── manifest.ts / icon.tsx / apple-icon.tsx / opengraph-image.tsx / robots.ts / sitemap.ts
│   └── api/
│       ├── reading/route.ts         # POST — 开场解读流式。Quota + token-budget 双重 gated。
│       │                            # max_tokens: 800, stream_options.include_usage。
│       ├── chat/free/route.ts       # POST — 自由聊天流式。从最近一次占卜取 bridge context
│       │                            # （time-aware）。max_tokens: 300。Quota + token-budget gated。
│       ├── waitlist/pro/route.ts    # POST { email, surface } —— 插入 waitlist_pro。
│       │                            # lower(email) 唯一索引，重复提交幂等。
│       ├── share/[id]/og/route.tsx  # GET — 9:16 分享图（RLS owner-only）
│       ├── push/subscribe/route.ts / push/unsubscribe/route.ts
│       └── cron/
│           ├── daily/route.ts        # GET — 生成今日卡（CRON_SECRET bearer）
│           └── push-daily/route.ts   # GET — 群发今日卡
│
├── components/
│   ├── AuthProvider.tsx         # Supabase session + 匿名 bootstrap + 过期会话自愈（refresh/re-anon）
│   ├── LocaleProvider.tsx / LocaleSwitcher.tsx
│   ├── PostHogProvider.tsx      # 纯副作用（return null）
│   ├── PWAInit.tsx / InstallPrompt.tsx / PushToggle.tsx / ShareSheet.tsx
│   ├── QuotaModal.tsx           # 三段式弹窗：wall → 邮箱收集 → 完成。reading + chat 共用。
│   │                            # 接受 `surface: "reading" | "chat"` prop。
│   ├── UserMenu.tsx / Wordmark.tsx
│   └── TarotCard.tsx            # 3D 翻转卡片。sm/md/lg 三档尺寸。
│
├── lib/
│   ├── i18n.ts / analytics.ts / tarot.ts / llm.ts
│   ├── characters/              # 角色注册表 —— prompt 新的住处。
│   │   ├── types.ts             #   Character 类型、PromptMode union、共享 prompt builder
│   │   │                        #   （buildReadingUserPrompt、buildDailyUserPrompt）。
│   │   ├── luna.ts              #   露娜完整 persona doc + 四种模式 × 两种语言的 prompt。
│   │   ├── kai.ts               #   Sprint-3 占位（DB 里 is_active=false）。真正的 prompt
│   │   │                        #   等 Kai 皮肤上线时再写。
│   │   └── index.ts             #   REGISTRY + getCharacter() + systemPromptFor(id,mode,locale)
│   ├── share.ts / share-fonts.ts / push.ts / push-client.ts / pwa.ts / legal.ts / site.ts
│   ├── db/
│   │   ├── readings.ts          # createReading / finalizeReading / retellReading /
│   │   │                        # listReadings / getReading / listMessages / insertMessage
│   │   ├── daily.ts             # todayUtcDate / getDailyCard / getLatestDailyCard
│   │   ├── chat.ts              # listChatMessages / insertChatMessage / hasCompletedReading /
│   │   │                        # clearChatHistory。错误日志统一成单行字符串。
│   │   ├── quota.ts             # READING_DAILY_LIMIT=3、CHAT_DAILY_LIMIT=30。
│   │   │                        # getTodayReadings / getTodayChatUserTurns /
│   │   │                        # hasReadingQuota / hasChatQuota。DB 出错 fail-closed。
│   │   └── usage.ts             # Token 兜底。DAILY_TOKEN_BUDGET（env，默认 30k）。
│   │                            # getTodayTokens / hasBudgetRemaining / recordUsage /
│   │                            # estimateTokens（拿不到 usage 时字符数 fallback）。
│   └── supabase/
│       ├── client.ts / server.ts / session.ts / admin.ts
│
├── proxy.ts                     # Next 16 对 middleware 的重命名
├── supabase/migrations/
│   ├── 001_initial_schema.sql      # readings + messages + RLS
│   ├── 002_daily_cards.sql         # daily_cards + public-select RLS
│   ├── 003_push_subscriptions.sql  # push_subscriptions + per-user RLS
│   ├── 004_characters.sql          # characters + user_character_state。Seed Luna（active）
│   │                               # 和 Kai（inactive）。readings 加 character_id 列并 backfill。
│   ├── 005_chat_messages.sql       # chat_messages（每用户每角色的 thread）
│   ├── 006_usage_daily.sql         # usage_daily（看不见的 token 兜底）
│   └── 007_waitlist_pro.sql        # waitlist_pro（Pro 等候名单邮箱收集）
├── scripts/
│   └── prepare-share-fonts.mjs     # wawoff2 → TTF
├── public/
│   ├── sw.js / manifest.webmanifest / fonts/share/
├── vercel.json                     # cron 配置
├── PROJECT.md / PROJECT.zh.md      # 这份文档（中英）
└── AGENTS.md / CLAUDE.md           # 警告："This is NOT the Next.js you know" —— Next 16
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
character_id text NOT NULL DEFAULT 'luna' (FK → characters.id, migration 004 加的，历史 backfill),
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

### `characters`（migration 004）
```
id text PK,                              -- "luna"、"kai"
display_name_en text, display_name_zh text,
tagline_en text, tagline_zh text,
portrait_url text NULL, portrait_thumb_url text NULL,
theme_color text DEFAULT '#f0a53a',
is_active bool DEFAULT true, sort_order int, created_at
```
RLS：`is_active = true` 的行公开 SELECT。写入仅限 service role（migration / 管理面板）。**prompt 文本不在这里** —— 在 `lib/characters/*.ts`，这样声音改动走 PR review 不走运行时写入。

### `user_character_state`（migration 004）
```
(user_id, character_id) PK, is_current bool,
chat_count int, reading_count int, last_interaction_at, created_at
```
partial unique index 保证每个用户至多一行 `is_current = true`。RLS own-rows。目前只是为将来的记忆 / 主动推送系统占位 —— app 里目前只有单角色 `DEFAULT_CHARACTER_ID`。

### `chat_messages`（migration 005）
```
id uuid PK, user_id uuid, character_id text DEFAULT 'luna',
role text CHECK ('user'|'assistant'), content text, created_at
```
RLS：own-rows（select / insert / delete）。索引在 `(user_id, character_id, created_at)` 上用于 thread 检索。给 `/chat` 的自由聊天 surface 用 —— 每个 (user, character) 一条 thread。跟 `messages` 表（绑在 `reading_id` 上的旧 in-reading followup 表，现在已经没人调了）不是一回事。

### `usage_daily`（migration 006）
```
(user_id, date) PK, prompt_tokens int, completion_tokens int, updated_at
```
RLS：用户读自己（给将来 UI 展示用）。写入仅 service role —— 用户代码不能刷自己的计数器。`/api/reading` 和 `/api/chat/free` 在流结束时调 `recordUsage()` 写入。对用户不可见：这是每日 LLM token 兜底（默认 30 000）。

### `waitlist_pro`（migration 007）
```
id uuid PK, email text, user_id uuid NULL,
surface text CHECK ('reading'|'chat'), created_at
```
`lower(email)` 唯一索引 —— 重复提交幂等。RLS insert-own-or-anon。客户端不读 —— service role 导出 / 日后 email 营销用。`surface` 记录是哪面墙导致的 signup（便于分析按 surface 的转化率）。

### 登录系统
Supabase 自管 `auth.users`。**匿名登录在 Supabase 项目设置里是打开状态**（之前需要手动开启，不要关掉）。access token 过期由 `AuthProvider.tsx` 的 bootstrap 负责（过期就 refresh 或 re-anon）。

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
| `DAILY_TOKEN_BUDGET` | 服务端 | 可选。每用户每天的 token 兜底上限。没设默认 `30000`。chat 墙对真用户太紧就调高，LLM 花销烫就调低。LiteLLM 侧也要设项目总预算 —— 在 LiteLLM 后台面板上设。 |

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

### 角色声音（这是产品本身）
`lib/characters/` 里的 prompt 是产品最大的质量杠杆。露娜的已经迭代了很多轮；Kai 的将来也要同样用心。`lib/luna-prompt.ts` 和 `lib/daily-prompt.ts` 在 Sprint 1 已经删了 —— 如果文档还提到这两个文件，文档过时了。**不要**随手 paraphrase 或"整理"声音规则。露娜的规则：

- 温暖但不腻；直接但不冷；"一个比你大五岁、见过一些事的朋友"。
- 零灵修-工业-联合体词汇：不用 "energy / vibration / higher self / divine feminine / ascension / manifestation / sacred journey / universe conspiring"。
- 中文禁词："能量 / 频率 / 高我 / 疗愈 / 显化 / 神圣的旅程 / 宇宙在眷顾 / 跃迁 / 看见你"。
- 不神棍话术：不说 "the cards are telling me…" 或 "your higher self knows…"。
- 塔罗是镜子不是预报。永远不说 "你会……"、"这件事会发生"。
- 结尾固定以 `Tonight's nudge:` / `今晚的一点建议：` 加一个具体的、今晚能做的小动作。
- **中文露娜不是英文的翻译** —— 中文 prompt 有自己独立的"反翻译腔"规则和具体反例。添加中文新文案：先看现有 ZH prompt，不要从 EN 翻译。

### 新增 / 编辑一个角色
- prompt 文本：`lib/characters/<id>.ts` —— 四种 `PromptMode`（`reading | followup | chat | daily`）× 两种语言，每一格都是一套独立校准的 system prompt。模式之间共享主题（声音规则、禁用词、危机兜底），但长度、节奏、结构因模式不同。在 `lib/characters/index.ts` 的 `REGISTRY` 里注册。
- DB metadata：migration 里 `characters` 表加一行（显示名、tagline、portrait URL、主题色、is_active、sort_order）。prompt 文本**不放 DB** —— prompt 走 PR review 不走 admin panel。
- 美术：每个角色有自己一套 22 张大阿卡纳牌面插画。风格必须**明显**区别于其他角色（调色板、线条质量、氛围）—— character-as-skin 的意义就在于露娜的世界和 Kai 的世界看起来不像"同一个 app 换了个名字"。详见 Section 11 "待办" 里的露娜牌面美术方案。
- 确保 `/chat` 和 `/reading/new` 都把 `character_id` 一路传到 `/api/chat/free` 和 `/api/reading`。目前两个页面都 hardcode 了 `DEFAULT_CHARACTER_ID = "luna"` —— 切换是 Sprint 3 的活。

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

## 11. 待办 / 接下来的工作

当前在线：MVP 占卜流程 + 每日一牌 + 分享卡 + push + PWA + 匿名 auth + companion-v1 chat + 软付费 + Pro 等候名单。接下来按 owner 和 Claude 商量好的优先级：

### 下一件（美术方向 —— 露娜的牌组）
**22 张大阿卡纳的插画，用 AIGC。** 产品目前只有文字 + 品牌色，牌面本身是极简的数字 + glyph + 米色方块。上一版手绘美术是下一个看得见的质量飞跃，也是"character-as-skin"策略的基础。

**美术方向（露娜的牌组）**：
- 参照系：Penguin Classics 封面 + Alan Lee 插画 + 简化版 Mucha / 新艺术运动 + Aubrey Beardsley 的线条 + 旧版画 / 书签式 engraving + Pamela Colman Smith (RWS) 的牌但**更疏朗、更有呼吸**。
- 绝对不要：Insta 神婆风（Wild Unknown、Morgan Greer）、水晶/能量/频率意象、霓虹/赛博朋克、动漫/少女、黑魔女审美、Rider-Waite 那种五彩缤纷。
- 调色板锁死在品牌色：琥珀 `#f0a53a`、酒红 `#b04e3e`（只作强调）、墨黑 `#1a130f`、书页米（现有牌面底色）。不要擅自引入新色。
- 构图：一张牌中央一个图腾（人物 / 物件 / 动物），大量留白，极细双线边框，顶部罗马数字，底部牌名。**绝不画露娜自己**（她是 reader 不是被读的对象）。

**AIGC 工作流 —— #1 大坑是 22 张之间风格漂移**：
1. 先写一页 `art/style-bible.md`（色块、字样、明确的 do / don't、3 张 mood 参考图）。
2. 选**一张 anchor**，来回迭代 30-50 次锁死。推荐 anchor：**IX 隐者**（最贴露娜的气质 —— 夜里的灯、书店、独坐）。**不要**从 0 愚者 开始 —— 那张被画烂了。
3. Anchor 锁死后，后面每张都用同样的 base prompt + anchor 图作 image-to-image reference。一张一张来，每张出来跟前一张对比。
4. 22 张都出完后，一起拿出来看整体，修复漂移最大的 2-3 张。

产出：22 张 PNG（如果工具能出 SVG 更好），替换 `components/TarotCard.tsx` 里当前的 `CardFace` 渲染。大概会落在 `public/cards/luna/<card-id>.png` + `TarotCard` 里接一个按角色切换 art pack 的开关。

### 露娜牌组之后（Kai 之前的验证关卡）
两周被动观察：
- 用户在不在截图 / 分享读牌或牌面？（`share_downloaded` + 社交上的提及）
- Chat 流量值不值得 token 花销？`waitlist_pro_submitted` 转化率多少？
- DAU / 回流率有没有变化？

**只有这些信号正面 → 才投入 Kai**。character-as-skin 美术成本不小；露娜还没被验证之前别烧。

### Character-as-skin（Kai，Sprint 3，gated on 上面）
Kai 在 `characters` 表里已经是 `is_active=false` 占位。真正要做的：
1. `lib/characters/kai.ts` 里写 Kai 的 persona doc + 8 个 prompt（reading/followup/chat/daily × en/zh）。他 22 岁，直接、切不解释，和露娜 31 岁的慢热温暖成对比。中文语言风格也要独立 —— 比露娜更短、更干、更快。
2. Kai 的独立 22 张牌组（同样的 AIGC 工作流，不同的 anchor 风格 —— 大概率冷色、硬线条、没那么怀旧）。
3. `characters` 表：Kai 的 `is_active=true`，`theme_color='#b04e3e'`（酒红）+ 头像。
4. **页面随角色换皮**：`/reading/new`、`/chat`、`/readings/[id]` 读到 `character_id='kai'` 时整体换 accent 色（可能还换背景 gradient）。框架已经有了 —— `characters.theme_color` 存着，UI 那边接上。
5. 角色选择器 UI：可能放在 `/` 或 UserMenu 里。读 `characters where is_active=true`。
6. 按角色的 `user_character_state.is_current`：用户选了哪个就停在哪个，直到手动切换。

**成本估算**：光美术就 2-3 周 part-time（配合 AIGC）。prompt + UI 接入再一周。

### 记忆系统（推迟到原生 app 版本）
pgvector 在 Supabase 上点一下就能装。架构：
- `memories` 表（id, user_id, content, embedding vector(1536), importance, created_at）
- 每 N 轮聊天或"重"消息时调 embedding API 存一条
- 下次请求 top-K 相似记忆拼进 bridge system message

现在不做是因为：owner 决定把记忆系统放到原生 app 版本。Web PWA 版本只用 40 轮 history cap 做"记忆"。到做 app 时再来谈这个。

### Google / Apple OAuth（推迟到原生 app 版本）
Google OAuth 在当前 Supabase 上半天就能搞定（Google Cloud 建 OAuth client → 贴进 Supabase 后台 → 加个按钮）。Apple 要一整天 + `$99/年 Apple Developer Account`。owner 决定 web 版不需要 —— 匿名登录 + 邮件 magic link 升级已经覆盖当前所有流程，加 OAuth 按钮只是给首次占卜路径加摩擦。做原生 app 时再来（Apple Sign In 在 App Store 上架里基本是强制的）。

### 近期运维类
- **换 Supabase SMTP**。默认 SMTP 每小时 2 封 + 只能发到白名单邮箱。任何营销之前：在 Supabase Auth 设置里配 **Resend**（免费档 3000/月）做自定义 SMTP。owner 有 `mynoctua.com`，在 Porkbun 配 DKIM/SPF。
- **真实 contact email**。`lib/legal.ts` 里 `CONTACT_EMAIL = "hello@noctua.app"` 是 placeholder。替换。
- **LiteLLM 总预算 alert**。在 LiteLLM 后台设月预算 USD 上限 + 80% email alert。每用户 token cap 是 app 侧护栏；LiteLLM 侧预算是商业侧护栏，兜住 app 侧漏掉的情况。
- **iOS Web Push 真机验证**。`/daily` 的 PushToggle 还没在真 iPhone 上验证过一次推送是否送达。

### 砍了不做（长期 / 明确现在不做）
- 完整 78 张（小阿卡纳）
- 星盘 / 占星
- 原生 iOS app（计划中，未排期）
- 年订阅（Pro 月付验证之后再谈）
- 真人占星师连线
- 支付集成（Stripe / Paddle / Lemon Squeezy）—— 等 waitlist 转化率信号

### 已知软问题
- **iOS Web Push** 必须先加到主屏 + 16.4+。`PushToggle` 有"先加到主屏"提示，但**真机上真的收到 push 从未验证过**。
- **某些牌的 glyph**（♋ ♈ ♃）系统默认渲染成彩色 emoji。`TarotCard.tsx` 用 `\uFE0E` 修了。以后加新牌要注意。
- **错误观测只有 PostHog + console**。有真用户之后接 Sentry 值得。
- **Magic link 邮件发送**从没在生产端到端跑过 —— 默认 Supabase SMTP 可能根本发不到。
- **角色选择器 UI 还没做**。reading 和 chat 页都 hardcode 了 `DEFAULT_CHARACTER_ID='luna'`。Kai 上线时两个都要改。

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
- **Minimax 拒绝多个连续 system message** —— `chat.completions.create` 里有 2 个或以上连续的 `role: "system"` 会返回 `"invalid chat setting (2013)"`。解决：用 `\n\n———\n\n` 把多段 system 拼成一条 system message。`/api/chat/free` 就是这么干的（prompt + bridge 合并）。
- **Minimax "chat content is empty"** —— 当我们短暂有过一版 opening line、只发 system 没 user turn 的时候，Minimax 返回 `"chat content is empty"`。兜底：加一个极简的 user turn（"（我打开了聊天）"）。后来整个 opening 分支删了（空 thread 就是空），但教训留着：永远不要给 Minimax 发全 system 的 payload。
- **Minimax 牌数幻觉** —— bridge message 明明写着"你抽到的三张牌"并列了三行，Minimax 在 follow-up 问题里还会说"那两张牌"。修复：加一行硬警告 `**这次一共抽了 3 张牌（不是 2 张，不是 4 张）**` + "不要自己编数量 / 编牌名 / 编解读"的约束。模式：数字精确性不能信 LLM；要就在 system message 里加数字护栏。
- **露娜开场白"回来了"的坑** —— Sprint 2 做过一版 /chat 首次进入 LLM 生成开场白的功能。即使写了负向 prompt 禁止 reunion 语气，模型还是开口就说"回来了"。两轮 prompt 加固（负例、time-aware 分支）没能稳定修好。最终：砍掉整个 opening 功能 —— 空 thread 就是空，等用户先说话。模式：prompt 怎么调都压不住的行为，砍掉依赖那个行为的功能。
- **匿名 JWT 过期导致软锁** —— 浏览器 tab 闲置超过 access_token 默认 1 小时 TTL 后，Supabase in-tab refresh 计时器错过窗口；session 还在 cookie 里但每个 API 调用都 401。UI 静默降级：`/chat` 显示 gate 屏（即使用户有 readings），因为 `hasCompletedReading` 401 了 fall through 到 `return false`。修复：`AuthProvider.bootstrap()` 检查 `session.expires_at`，过期或临近就 `refreshSession()`（或 signOut + 重新匿名）。模式：不要只相信 storage 里的 auth 状态；启动时要验证它还活着。
- **PostgREST HEAD+count 在过期 auth 下被 abort** —— `.select("id", { count: "exact", head: true })` 结合 RLS + 过期 JWT 在 Chrome 里表现为 `ERR_ABORTED`。修复：存在性查询改用 `.select("id").limit(1)` 更稳（读更少、没有 abort 模式）。要真正数值的 quota 查询保留 `count: "exact", head: true`。
- **Supabase client 错误日志通过 console 管道会丢细节** —— `console.error("...", errorObject)` 在 preview / CI 日志抓取里显示成 `[object Object]`。修复：改成单行格式化字符串 `code=${e.code} message=${e.message} details=${e.details} hint=${e.hint}`。`lib/db/chat.ts` 和 `lib/db/quota.ts` 都用这个模式；老文件可能还没改。

---

## 14. 在这个仓库里 Claude 永远该做的事

1. **改任何 Next.js API 之前先读 `AGENTS.md` + `node_modules/next/dist/docs/`**，因为 Next 16 有破坏性变更，跟训练数据不一致。
2. **守住 `lib/analytics.ts` 里的隐私规则**。事件里永远不带内容文字。永远。
3. **守住角色声音**。`lib/characters/luna.ts` 里的规则是打出来的，不要 paraphrase。Kai 上线时他那套 `lib/characters/kai.ts` 同样规矩。
4. **推之前 build 必须过**。`pnpm run build` 是闸门 —— 它会抓 `pnpm dev` 不抓的 TS strict 错。
5. **PR body 纪律**。Summary / What ships / Reviewer notes / Test plan，保持住。
6. **中文回复**除非是写代码 / commit / PR body。
7. **有风险 / 不可逆的操作先问**：DB 迁移、域名改动、env 轮换、force-push。owner 配合，确认几乎零成本。

---

*快照结束。祝你接手顺利。*
