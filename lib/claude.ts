// Server-only Claude helper. Both API routes go through here so the JSON-handling
// is identical and reliable: a strict JSON-only system instruction + stripToJson()
// + a runtime validator, so anything off-schema throws and the route serves cache.
// The large, static system prompt is prompt-cached to cut cost + latency on repeats.

import Anthropic from "@anthropic-ai/sdk";
import { MODEL } from "./prompts";

export function getClient(): Anthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

/** Pull a clean JSON object string out of a model response, fences or not. */
export function stripToJson(raw: string): string {
  let s = raw.trim();
  if (s.startsWith("```")) {
    s = s
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();
  }
  const first = s.indexOf("{");
  const last = s.lastIndexOf("}");
  if (first !== -1 && last !== -1 && last > first) s = s.slice(first, last + 1);
  // tolerate the most common LLM JSON glitch: a trailing comma before } or ]
  s = s.replace(/,(\s*[}\]])/g, "$1");
  return s;
}

/**
 * One structured Claude call. Throws (so callers fall back to cache) if:
 *   - no API key,
 *   - the network hangs past the timeout,
 *   - the response can't be parsed as JSON, OR
 *   - the parsed object fails `validate` (i.e. it parsed but drifted off-schema).
 * That last guard matters: a response that parses but is semantically wrong would
 * otherwise render to the judges as "live". Failing it routes to the real cache.
 */
export async function callJson<T>(opts: {
  system: string;
  user: string;
  maxTokens: number;
  validate?: (v: unknown) => void;
}): Promise<T> {
  const client = getClient();
  if (!client) throw new Error("ANTHROPIC_API_KEY is not set");

  const resp = await client.messages.create(
    {
      model: MODEL,
      max_tokens: opts.maxTokens,
      // cache the static system prompt (schema + underwriting rubric) across calls
      system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
      // NOTE: this model rejects assistant-message prefill, so reliability comes from
      // the strict "JSON only, begin with {" instruction + stripToJson() + validators.
      messages: [{ role: "user", content: opts.user }],
    },
    // generous enough for a live generation to finish, bounded so bad wifi fails
    // into the cache fallback instead of hanging the demo
    { timeout: 60000, maxRetries: 0 },
  );

  const text = resp.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("");

  const jsonText = stripToJson(text);
  const parsed = JSON.parse(jsonText) as T;
  if (opts.validate) opts.validate(parsed);
  return parsed;
}
