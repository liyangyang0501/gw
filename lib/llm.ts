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

/** Roleplay model for Luna's user-facing voice surfaces.
 *  Keep this on a non-reasoning chat model by default. Reasoning models
 *  tend to leak analysis-shaped phrasing into character output, which is
 *  exactly the "AI-but-trying-to-sound-human" failure mode Noctua is
 *  trying to avoid.
 */
export const ROLEPLAY_LLM_MODEL =
  process.env.ROLEPLAY_LLM_MODEL ?? "deepseek-v3.2";

/** Utility model for non-character helper tasks such as example chips. */
export const UTILITY_LLM_MODEL =
  process.env.UTILITY_LLM_MODEL ?? "deepseek-v3.2";

/** Backwards-compatible alias for older imports. New Luna-facing routes
 *  should use ROLEPLAY_LLM_MODEL explicitly.
 */
export const LLM_MODEL = ROLEPLAY_LLM_MODEL;
