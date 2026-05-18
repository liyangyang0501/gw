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
 *  Currently on glm-5.1 — heavy reasoning model (700-1500 reasoning
 *  tokens per call, 30-45s end-to-end for a real reading prompt).
 *  Per-route maxDuration has been raised to 600s to absorb this; if
 *  Vercel rejects 600 on deploy (Pro plan caps at 300), drop to 300
 *  in the affected route files. The /api/reading/examples endpoint
 *  pins deepseek-v3.2 directly because JSON generation doesn't need
 *  the reasoning overhead.
 *  Revertable via LITELLM_MODEL env var: deepseek-v3.2 is the proven
 *  fast/cheap fallback (no reasoning, 1-3s TTFT, listens to the prompt
 *  much better than glm).
 *  The LiteLLM proxy handles the actual routing. */
export const LLM_MODEL = process.env.LITELLM_MODEL ?? "glm-5.1";
