import { getLLMClient, UTILITY_LLM_MODEL } from "@/lib/llm";

export const runtime = "nodejs";

// GET /api/reading/examples?locale=en|zh
//
// Returns 3 short example questions for the compose-a-reading screen.
// Asks the LLM for fresh ones, cached at the edge for an hour so the
// per-visitor LLM cost stays effectively zero. Falls back to the
// hardcoded i18n examples on any failure — the page must always have
// something to show, even cold-start or LLM outage.

const FALLBACK_EN = [
  "I'm stuck between two choices and neither feels right.",
  "Something's off but I can't put it into words.",
  "I keep going back to someone I said I wouldn't.",
];

const FALLBACK_ZH = [
  "夹在两个选择中间，哪个都觉得不对。",
  "说不上哪里不对，但就是不对劲。",
  "说过不再见的那个人，我又联系了。",
];

const SYSTEM_EN = `You write 3 short example questions for a tarot app's compose page. Users see them as buttons that pre-fill the question field, so they need to feel like something a real person would actually type at 1am.

Each one must be:
- ONE sentence
- A specific, concrete situation — not abstract
- Emotionally true but not dramatic
- 8 to 22 words
- About things people really come to tarot with: relationships, work, choices, doubts, regret, hope, family, money, leaving, staying, contacting someone, being contacted

DO NOT write the AI-flavored kind — these are what to avoid:
- "What does my future hold?"
- "How do I find inner peace?"
- "Should I take the next step in my journey?"
- "What's blocking my abundance?"
- Anything with "journey", "energy", "manifest", "align", "highest self"
- Vague "how do I move forward" type questions
- Questions in third-person abstract ("How can one know when...")

DO write the human kind — these are the target:
- "I'm stuck between two choices and neither feels right."
- "Something's off but I can't put it into words."
- "I keep going back to someone I said I wouldn't."
- "I haven't told anyone but I'm thinking of quitting next month."
- "She hasn't replied in four days and I keep checking."

Vary the topics across the 3. Don't make them all about relationships.

Output ONLY a JSON array of 3 strings. No prose, no markdown, no explanation. Just the array.`;

const SYSTEM_ZH = `你要为塔罗 app 的"提问页"写 3 个示例问题。用户会看到它们作为按钮，点了之后会自动填到输入框里。所以这些句子要像一个真实的人凌晨 1 点会打出来的话。

每条必须：
- 一句话
- 具体的、可感的情境，不是抽象的
- 情感真实但不戏剧
- 12 到 28 个字
- 关于人们真正问塔罗的事：关系、工作、选择、悔恨、希望、家人、钱、走还是留、联系还是不联系

不要写这种 AI 味的（这些是反例）：
- "我的未来会怎样？"
- "如何找到内心的平静？"
- "我的人生旅程该如何继续？"
- "如何才能成为更好的自己？"
- 任何带"旅程"、"能量"、"显化"、"高我"、"自我成长"的
- 模糊的"如何向前走"类问题
- 第三人称抽象问法（"一个人在什么时候才能知道……"）

要写这种像人话的（这些是目标）：
- "夹在两个选择中间，哪个都觉得不对。"
- "说不上哪里不对，但就是不对劲。"
- "说过不再见的那个人，我又联系了。"
- "还没跟谁说过，但我在想下个月辞职。"
- "她四天没回我消息了，我一直在看手机。"

三条话题要错开。不要全都关于感情。

只输出 JSON 数组，3 个字符串。不要任何前言、说明、markdown。只要数组本身。`;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const locale = searchParams.get("locale") === "zh" ? "zh" : "en";
  const fallback = locale === "zh" ? FALLBACK_ZH : FALLBACK_EN;
  const system = locale === "zh" ? SYSTEM_ZH : SYSTEM_EN;

  try {
    const client = getLLMClient();
    // We pin a non-reasoning model here regardless of LLM_MODEL. Reasoning
    // models (v4-flash, v4-pro) burn 200-1000+ tokens "thinking" before
    // emitting the JSON array, which (a) blows past any reasonable
    // max_tokens budget and silently truncates the response into the
    // reasoning phase, and (b) adds 10-15s of latency for what should
    // be a near-instant call. v3.2 is non-reasoning and returns in 1-3s.
    const res = await client.chat.completions.create({
      model: UTILITY_LLM_MODEL,
      messages: [{ role: "system", content: system }],
      temperature: 0.95,
      max_tokens: 600,
    });
    const text = res.choices[0]?.message?.content?.trim() ?? "";

    // Pull the first JSON array out of the response. LLMs sometimes wrap
    // the output in code fences or prose despite "JSON only" instructions.
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) throw new Error("no array in response");
    const parsed = JSON.parse(match[0]) as unknown;
    if (
      !Array.isArray(parsed) ||
      parsed.length < 3 ||
      !parsed.every((s) => typeof s === "string" && s.trim().length > 0)
    ) {
      throw new Error("invalid array shape");
    }
    const examples = parsed.slice(0, 3).map((s) => (s as string).trim());

    return Response.json(
      { examples },
      {
        headers: {
          // Browser keeps it 5 min; the edge holds for an hour and
          // revalidates in the background for a day after that, so a
          // cold cache never blocks the page.
          "Cache-Control":
            "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (err) {
    console.error("[reading/examples] generation failed:", err);
    return Response.json(
      { examples: fallback, fallback: true },
      // Don't cache fallbacks for long — we want the next request to
      // retry the LLM rather than serve stale defaults for an hour.
      { headers: { "Cache-Control": "public, max-age=30" } },
    );
  }
}
