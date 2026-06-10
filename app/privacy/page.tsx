"use client";

import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { useLocale } from "@/components/LocaleProvider";
import { CONTACT_EMAIL, LAST_UPDATED } from "@/lib/legal";

// Privacy policy. Written close to Luna's voice in the intro but plain-
// structured in the rest of the document — legal + product clarity both
// want concrete facts, not "vibes". Sections are factual and must stay
// in sync with what the app actually does.
export default function PrivacyPage() {
  const { locale } = useLocale();
  return (
    <>
      <header className="app-shell-header w-full px-5 pt-5 pb-3 flex items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </header>
      <main className="flex-1 px-5 pb-20 mx-auto w-full max-w-[680px] pt-6 sm:pt-12">
        {locale === "zh" ? <ZH /> : <EN />}
      </main>
    </>
  );
}

function EN() {
  return (
    <article className="docbody">
      <BackLink />
      <h1>Privacy</h1>
      <p className="lede">
        The short version: Noctua stores what you ask Luna and what she
        says back, because that&apos;s the whole point of the reading.
        We don&apos;t do anything else with it — no ads, no resale, no
        training our own model on your words.
      </p>

      <h2>What we keep</h2>
      <p>When you use Noctua, we save:</p>
      <ul>
        <li>
          <strong>Your reading.</strong> The question you typed, the three
          cards drawn, Luna&apos;s interpretation, and any follow-up
          messages. Stored in Supabase, visible only to your account
          (enforced at the database level with row-level security).
        </li>
        <li>
          <strong>Auth identity.</strong> Either an anonymous Supabase
          session (nothing personal — just a random id in a cookie) or,
          if you&apos;ve used the magic-link sign-in, your email address.
        </li>
        <li>
          <strong>Push subscription.</strong> Only if you opted in on the
          daily-card page. The endpoint URL and encryption keys your
          browser handed out — nothing personally identifying.
        </li>
        <li>
          <strong>Usage metadata</strong> in PostHog: which pages you
          visited, how long a reading took, the card ids you drew, the
          length of things (not the text). Explicitly <em>never</em> the
          content of your question, Luna&apos;s reply, or any message
          body.
        </li>
      </ul>

      <h2>Third parties we talk to</h2>
      <ul>
        <li>
          <strong>Supabase</strong> — database + auth + email delivery for
          magic links. EU/US region. Supabase never sees your content
          in plaintext outside the database itself.
        </li>
        <li>
          <strong>LiteLLM-routed language model</strong> — we send your
          question and the cards drawn so Luna can write back. We use
          providers with no-training policies and we do not send any
          identifying metadata with the request.
        </li>
        <li>
          <strong>PostHog</strong> — product analytics. Metadata only,
          hosted on PostHog Cloud.
        </li>
        <li>
          <strong>Vercel</strong> — hosts the app and sends push
          notifications.
        </li>
      </ul>

      <h2>What we never do</h2>
      <ul>
        <li>Sell your data.</li>
        <li>Share it with advertisers.</li>
        <li>Train our own AI on your questions or Luna&apos;s replies.</li>
        <li>
          Read what you wrote. (Yes, the data is in the database. No, no
          human is reading through it.)
        </li>
      </ul>

      <h2>Your rights</h2>
      <p>
        You can delete a reading from <code>/readings</code> at any time.
        If you want your entire account and history gone, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the
        email you signed in with and we&apos;ll remove everything within
        30 days.
      </p>
      <p>
        If you&apos;re in the EU/UK/California, you also have the right to
        request a copy of what we have, to correct it, or to object to
        processing — same email.
      </p>

      <h2>Cookies &amp; local storage</h2>
      <p>
        We use a few:
      </p>
      <ul>
        <li>
          <strong>Supabase auth cookies</strong> keep you signed in.
        </li>
        <li>
          <strong>PostHog cookie</strong> (<code>ph_*</code>) groups your
          sessions into one person for analytics.
        </li>
        <li>
          <strong>Local storage</strong> for your language preference and
          whether you&apos;ve dismissed the install prompt.
        </li>
      </ul>
      <p>
        No tracking pixels. No third-party advertising cookies.
      </p>

      <h2>Kids</h2>
      <p>
        Noctua is for people 13 and older (16 in the EU). It&apos;s a
        reflection tool and occasionally touches on heavy subjects;
        it&apos;s not for children. If we find out we&apos;ve collected
        data from a minor under the threshold for their region, we
        delete it.
      </p>

      <h2>Changes</h2>
      <p>
        If this policy changes in a way that affects what we collect or
        who sees it, we&apos;ll say so on the homepage for at least 14
        days before it takes effect.
      </p>

      <Footer />
    </article>
  );
}

function ZH() {
  return (
    <article className="docbody">
      <BackLink />
      <h1>隐私</h1>
      <p className="lede">
        一句话：Noctua 会保存你问露娜的话，和她回你的话 ——
        因为这就是占卜本身。我们不拿它做别的事：不卖数据、不放广告、不用你的文字训我们自己的模型。
      </p>

      <h2>我们保存什么</h2>
      <p>你用 Noctua 的时候，我们存：</p>
      <ul>
        <li>
          <strong>占卜本身</strong>——你写的问题、抽到的三张牌、露娜的解读、你和她的追问对话。
          存在 Supabase 里，只有你自己的账号看得到（数据库层面有行级权限控制强制隔离）。
        </li>
        <li>
          <strong>登录身份</strong>——要么是一个匿名 Supabase session（什么个人信息都没有，就是一个 cookie 里的随机 id），
          要么是你用邮件链接登录过之后的那个邮箱。
        </li>
        <li>
          <strong>推送订阅</strong>——只有你在"每日一牌"页主动开启推送之后才有。
          存的是浏览器给的 endpoint URL 和加密公钥——没有任何个人身份信息。
        </li>
        <li>
          <strong>使用行为元数据</strong>（在 PostHog）——你打开过哪些页、一次占卜花了多久、抽到哪张牌 id、各种东西的长度。
          明确地<em>永远不会</em>包括你问题的文字、露娜回复的文字、任何消息内容。
        </li>
      </ul>

      <h2>我们会联系的第三方</h2>
      <ul>
        <li>
          <strong>Supabase</strong>——数据库 + 登录 + 登录链接邮件。
          欧盟/美国机房。Supabase 自己看不到你的内容明文（除了数据库里本身）。
        </li>
        <li>
          <strong>LiteLLM 代理的大语言模型</strong>——我们把你的问题和抽到的牌发过去，露娜才能回你话。
          我们用的是承诺"不拿你的对话去训练"的服务商，请求里也不会带任何能识别你的元数据。
        </li>
        <li>
          <strong>PostHog</strong>——产品数据分析。只发元数据。托管在 PostHog Cloud。
        </li>
        <li>
          <strong>Vercel</strong>——网站的托管 + 推送发送。
        </li>
      </ul>

      <h2>我们绝不做的事</h2>
      <ul>
        <li>卖你的数据。</li>
        <li>把它分享给广告商。</li>
        <li>用你的问题或露娜的回答训我们自己的 AI。</li>
        <li>人工翻看你写的东西。（是的，数据在数据库里。不是的，没有人在里面读。）</li>
      </ul>

      <h2>你的权利</h2>
      <p>
        你随时可以在 <code>/readings</code> 里删掉一次占卜。
        如果你想把整个账号和历史都清掉，用你登录时的邮箱发邮件到{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>，我们 30 天内清除所有数据。
      </p>
      <p>
        如果你在欧盟 / 英国 / 加州，你还有权请求一份我们手里数据的副本、修正它、或反对某些处理——同一个邮箱。
      </p>

      <h2>Cookie 和本地存储</h2>
      <p>我们用了几个：</p>
      <ul>
        <li><strong>Supabase 的登录 cookie</strong> 让你保持在线。</li>
        <li>
          <strong>PostHog cookie</strong>（<code>ph_*</code>）把你的每次访问归到同一个人便于分析。
        </li>
        <li>
          <strong>localStorage</strong> 存你的语言偏好、是否关掉过"添加到主屏幕"提示。
        </li>
      </ul>
      <p>没有跟踪像素。没有第三方广告 cookie。</p>

      <h2>未成年</h2>
      <p>
        Noctua 面向 13 岁及以上（欧盟 16 岁以上）。
        这是一个自我反思的工具，偶尔会触到沉重的话题，不是给小孩子玩的。
        如果我们发现收集到了低于当地年龄限制的未成年人的数据，会删除它。
      </p>

      <h2>变更</h2>
      <p>
        如果本政策变动涉及我们收集什么、谁能看见，我们会在首页显著位置提前公告至少 14 天。
      </p>

      <Footer />
    </article>
  );
}

function BackLink() {
  const { locale } = useLocale();
  return (
    <Link
      href="/"
      className="font-label text-[10px] text-[var(--color-paper-faint)] hover:text-[var(--color-paper)] transition-colors block mb-6"
    >
      {locale === "zh" ? "← 首页" : "← home"}
    </Link>
  );
}

function Footer() {
  const { locale } = useLocale();
  return (
    <p className="mt-12 font-label text-[10px] text-[var(--color-paper-faint)]">
      {locale === "zh"
        ? `上次更新：${LAST_UPDATED}`
        : `last updated: ${LAST_UPDATED}`}
    </p>
  );
}
