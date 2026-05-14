import OpenAI from "openai";

// Lazy, module-scoped OpenAI client configured against our LiteLLM proxy.
//
// Why lazy? Vercel's `next build` collects page data by evaluating every
// route module. If we construct the client at the top of a route file,
// OpenAI's constructor runs during build and throws "Missing credentials"
// when env vars aren't injected yet. Deferring construction to the first
// actual request means:
//   - Build-time evaluation is a no-op
//   - All three consumers (reading, chat, cron-daily) share one client
//     per warm Lambda / Node process, avoiding repeated TCP setup
//   - A missing env var now fails the request, not the build — and with
//     a clearer error message.

let cached: OpenAI | null = null;

export function getLLMClient(): OpenAI {
  if (cached) return cached;
  const apiKey = process.env.LITELLM_API_KEY;
  const baseURL = process.env.LITELLM_BASE_URL;
  if (!apiKey || !baseURL) {
    throw new Error(
      "LLM client misconfigured: set LITELLM_API_KEY and LITELLM_BASE_URL",
    );
  }
  cached = new OpenAI({ apiKey, baseURL });
  return cached;
}

/** Model name used for all Luna completions. Overridable per environment.
 *  Currently testing deepseek-v4-flash — also a reasoning model like
 *  v4-pro, so the chat-vs-reading TTFT story is the same (silence
 *  during the reasoning phase, then streamed output), but routed via
 *  the Novita provider it lands ~700ms faster end-to-end. The 504
 *  risk on long readings is still live; if it bites in prod, revert
 *  to "deepseek-v3.2" (no reasoning, 1-3s TTFT).
 *  The LiteLLM proxy handles the actual routing. */
export const LLM_MODEL = process.env.LITELLM_MODEL ?? "deepseek/deepseek-v4-flash";
