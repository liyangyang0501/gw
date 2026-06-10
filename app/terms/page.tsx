"use client";

import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "@/components/UserMenu";
import { useLocale } from "@/components/LocaleProvider";
import { CONTACT_EMAIL, LAST_UPDATED } from "@/lib/legal";

// Terms of service + the user-facing disclaimer (tarot is not fortune-
// telling, not medical/legal/financial advice, LLM output can be wrong).
// Kept in one page because splitting them creates legal-page-soup and
// nobody reads the second one.
export default function TermsPage() {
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
      <h1>Terms &amp; disclaimer</h1>
      <p className="lede">
        Noctua is a reflection tool, not a fortune teller. Luna is an AI.
        She&apos;s good company for thinking, but she isn&apos;t a
        psychic, a therapist, a doctor, a lawyer, or a financial advisor
        — and the cards aren&apos;t predicting anything. Use what
        resonates; ignore what doesn&apos;t.
      </p>

      <h2>What Noctua is</h2>
      <p>
        Noctua pairs a tarot draw with an AI-generated interpretation in
        Luna&apos;s voice. It&apos;s meant for self-reflection and
        entertainment. Some people find it useful for thinking through
        something hard. Others find it a pleasant way to slow down at
        night. Both are fine uses.
      </p>

      <h2>What Noctua is not</h2>
      <ul>
        <li>
          <strong>Not fortune-telling.</strong> The cards don&apos;t
          predict the future. Luna describes patterns. What you do with
          those descriptions is on you.
        </li>
        <li>
          <strong>Not medical, legal, or financial advice.</strong> If
          you&apos;re dealing with something that needs a doctor, a
          lawyer, or an accountant, please see one. Luna is not a
          substitute.
        </li>
        <li>
          <strong>Not therapy.</strong> Luna is warm, but she&apos;s not
          a licensed clinician, and she can&apos;t call someone if
          you&apos;re in crisis.
        </li>
        <li>
          <strong>Not always right.</strong> Luna is a language model.
          She can be confidently wrong about facts. Don&apos;t rely on
          her for factual correctness.
        </li>
      </ul>

      <h2>If you&apos;re in crisis</h2>
      <p>
        If you&apos;re in immediate danger, having thoughts of
        suicide or self-harm, or worried about someone who is:{" "}
        <strong>please talk to a real human right now.</strong>
      </p>
      <ul>
        <li>US: 988 (Suicide &amp; Crisis Lifeline)</li>
        <li>Global: befrienders.org lists crisis lines by country</li>
        <li>China: 400-161-9995 (Beijing Suicide Research and Prevention Center)</li>
      </ul>

      <h2>Age</h2>
      <p>
        You need to be 13 or older to use Noctua (16 or older in the EU).
        If you&apos;re younger, this isn&apos;t the right place for you.
      </p>

      <h2>Your content</h2>
      <p>
        Whatever you type in stays yours. By using Noctua you give us
        permission to store it and send it through the LLM as described
        in the <Link href="/privacy">privacy policy</Link>, but we
        don&apos;t claim any ownership over your questions, and
        we don&apos;t use them to train models.
      </p>

      <h2>Acceptable use</h2>
      <p>Don&apos;t use Noctua to:</p>
      <ul>
        <li>Impersonate someone else.</li>
        <li>Try to jailbreak Luna into doing something she&apos;s not
          built for.</li>
        <li>Scrape, overload, or abuse the service.</li>
        <li>Do anything illegal.</li>
      </ul>
      <p>
        We can suspend or remove accounts that violate these, but we
        aren&apos;t looking for reasons to — we just want people to use
        this the way it&apos;s meant to be used.
      </p>

      <h2>No warranties</h2>
      <p>
        Noctua is provided &ldquo;as is&rdquo;. We do our best to keep it
        running and honest, but we don&apos;t guarantee it&apos;ll be
        available, bug-free, or that Luna&apos;s output will be helpful
        in any specific situation. You&apos;re responsible for your own
        decisions.
      </p>

      <h2>Liability</h2>
      <p>
        To the extent the law allows, we&apos;re not liable for damages
        arising out of your use of Noctua — including anything inspired
        by something Luna said.
      </p>

      <h2>Changes</h2>
      <p>
        If these terms change in a way that meaningfully affects how you
        use Noctua, we&apos;ll announce it on the homepage for at least
        14 days before it takes effect.
      </p>

      <h2>Contact</h2>
      <p>
        Questions, takedown requests, or anything else: {" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <Footer />
    </article>
  );
}

function ZH() {
  return (
    <article className="docbody">
      <BackLink />
      <h1>使用条款与免责</h1>
      <p className="lede">
        Noctua 是一个自我反思的工具，不是算命。露娜是 AI——
        她是一个好的思考陪伴，但她不是灵媒、不是心理医生、不是医生、不是律师、不是理财师；
        牌也不预测任何事情。
        有共鸣的地方你留着，没共鸣的就忽略。
      </p>

      <h2>Noctua 是什么</h2>
      <p>
        Noctua 把塔罗抽牌和 AI 生成的露娜语气解读结合在一起。
        它用于自我反思和陪伴自己。
        有人觉得它帮助自己想清楚一些难的事；有人只是觉得它适合在夜里慢下来一会儿。
        两种都是正常的用法。
      </p>

      <h2>Noctua 不是什么</h2>
      <ul>
        <li>
          <strong>不是算命</strong>。
          牌不预测未来。露娜描述的是一些模式。
          看到这些描述之后你怎么做，是你自己的事。
        </li>
        <li>
          <strong>不是医疗 / 法律 / 财务建议</strong>。
          如果你的事情需要医生、律师或会计师，请去找他们。露娜不能代替。
        </li>
        <li>
          <strong>不是心理咨询</strong>。
          露娜虽然温暖，但她没有持证资质，你真正陷入危机时她也没法打电话叫人。
        </li>
        <li>
          <strong>不一定总是对</strong>。
          露娜是一个语言模型。她在事实层面可能自信地出错。不要依赖她做事实核查。
        </li>
      </ul>

      <h2>如果你正处于危机中</h2>
      <p>
        如果你此刻正处于危险中、有自杀或自伤的念头、或者担心身边的人有：
        <strong>请现在就和一个真正的人说话。</strong>
      </p>
      <ul>
        <li>中国大陆：400-161-9995（北京心理危机研究与干预中心）</li>
        <li>香港：2389 2222（撒玛利亚会）</li>
        <li>台湾：1995（生命线）</li>
        <li>全球：befrienders.org 列有各国危机热线</li>
      </ul>

      <h2>年龄</h2>
      <p>
        使用 Noctua 需要 13 岁及以上（欧盟地区需 16 岁及以上）。
        如果你还小于这个年龄，这里不是你应该来的地方。
      </p>

      <h2>你写的内容</h2>
      <p>
        你输入的内容，所有权仍然是你的。
        使用 Noctua 的时候，你同意我们按
        <Link href="/privacy">隐私政策</Link>所说的那样存储它、发送给大语言模型——
        但我们不主张对你的问题拥有任何权利，也不拿它们去训练模型。
      </p>

      <h2>可接受的使用</h2>
      <p>不要用 Noctua 来：</p>
      <ul>
        <li>冒充他人。</li>
        <li>尝试越狱露娜去做她本来不做的事。</li>
        <li>爬取 / 过载 / 滥用服务。</li>
        <li>做任何违法的事。</li>
      </ul>
      <p>
        违反的账号我们会暂停或删除，但我们并不在主动找理由封人——
        只希望大家按它本来的样子来使用。
      </p>

      <h2>没有担保</h2>
      <p>
        Noctua 按"现状"提供。
        我们尽力让它一直在线、保持诚实，但不能保证它一直可用、没有 bug，
        或者露娜的输出在任何具体情形下都有帮助。
        你对自己的决定负责。
      </p>

      <h2>责任限制</h2>
      <p>
        在法律允许的范围内，对于你使用 Noctua 所产生的任何损失，
        我们不承担责任——包括基于露娜说过的任何话所做的选择。
      </p>

      <h2>变更</h2>
      <p>
        如果本条款有重大变更影响你的使用方式，
        我们会在首页提前公告至少 14 天。
      </p>

      <h2>联系</h2>
      <p>
        问题、删除申请、或其他任何事情：{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>。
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
