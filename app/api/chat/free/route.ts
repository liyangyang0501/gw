import { getLLMClient, LLM_MODEL } from "@/lib/llm";
import {
  systemPromptFor,
  getCharacter,
  DEFAULT_CHARACTER_ID,
} from "@/lib/characters";
import type { ChatMessage } from "@/lib/characters/types";
import type { Locale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type Body = {
  locale?: Locale;
  character_id?: string;
  // Full conversation so far, oldest first. The last turn must be a
  // user message — that's what the character is about to reply to.
  // On first load (generating the opening line) pass an empty array.
  history: ChatMessage[];
  // When true, we're asking for the character's opening line on a
  // fresh thread. history must be empty. Skips the "must end with user"
  // check and passes a one-line system nudge.
  opening?: boolean;
};

// Free-form companion chat — uses the character's `chat` mode prompt.
// Requires auth + at least one completed reading with this character
// (break-the-ice rule). Streams the response.
export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return new Response("invalid json", { status: 400 });
  }

  if (!Array.isArray(body.history)) {
    return new Response("missing history", { status: 400 });
  }

  const locale: Locale = body.locale === "zh" ? "zh" : "en";
  const characterId = body.character_id ?? DEFAULT_CHARACTER_ID;
  const opening = body.opening === true;

  if (opening && body.history.length !== 0) {
    return new Response("opening requires empty history", { status: 400 });
  }
  if (!opening) {
    const last = body.history[body.history.length - 1];
    if (!last || last.role !== "user") {
      return new Response("history must end with a user turn", { status: 400 });
    }
  }

  // Auth + gate: must have a completed reading with this character.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("unauthorized", { status: 401 });

  const { count, error: gateErr } = await supabase
    .from("readings")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("character_id", characterId)
    .eq("status", "complete");
  if (gateErr) {
    console.error("[chat/free] gate check failed:", gateErr);
    return new Response("gate check failed", { status: 500 });
  }
  if ((count ?? 0) === 0) {
    return new Response("reading-required", { status: 403 });
  }

  const systemPrompt = systemPromptFor(characterId, "chat", locale);

  // Opening-line nudge: give the model a tiny instruction rather than
  // relying on a user message. Keeps the chat prompt contract clean.
  const openingNudgeEn =
    "This is the first time the person has opened chat with you after their reading. Write a single short opening message — one or two sentences, no more — that gently acknowledges you two already shared a reading and leaves space for them to say anything (or nothing). Do not bring the cards back up unless they do. Do not ask a big question.";
  const openingNudgeZh =
    "这是 ta 占卜结束后第一次打开聊天。写一条短短的开场：一到两句就够。轻轻地承接你们刚刚一起读过牌这件事，然后把空间留给 ta——ta 想说什么都可以，什么都不说也可以。不要主动把牌拉回来。不要抛出一个大问题。";

  const llmMessages = opening
    ? [
        { role: "system" as const, content: systemPrompt },
        {
          role: "system" as const,
          content: locale === "zh" ? openingNudgeZh : openingNudgeEn,
        },
      ]
    : [
        { role: "system" as const, content: systemPrompt },
        ...body.history.map((m) => ({ role: m.role, content: m.content })),
      ];

  const stream = await getLLMClient().chat.completions.create({
    model: LLM_MODEL,
    stream: true,
    temperature: 0.9,
    messages: llmMessages,
  });

  const displayName = getCharacter(characterId).nameFor(locale);
  const encoder = new TextEncoder();
  const rs = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const delta = chunk.choices?.[0]?.delta?.content ?? "";
          if (delta) controller.enqueue(encoder.encode(delta));
        }
      } catch (err) {
        const fallback =
          locale === "zh"
            ? `\n\n（${displayName}那边安静了一下——过一会儿再试试。）`
            : `\n\n(${displayName} went quiet for a moment — try again in a minute.)`;
        controller.enqueue(encoder.encode(fallback));
        console.error("chat/free stream error:", err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(rs, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
