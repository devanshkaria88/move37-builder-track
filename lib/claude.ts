// Server-only Claude helper. Both API routes go through here so the JSON-handling
// is identical and reliable. We prefill the assistant turn with "{" so the model
// emits a JSON object and nothing else; we re-prepend it before parsing.

import Anthropic from "@anthropic-ai/sdk";
import { MODEL, ASSISTANT_JSON_PREFILL } from "./prompts";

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
  return s;
}

/** One structured Claude call. Throws if no key or on parse failure (callers fall back to cache). */
export async function callJson<T>(opts: {
  system: string;
  user: string;
  maxTokens: number;
}): Promise<T> {
  const client = getClient();
  if (!client) throw new Error("ANTHROPIC_API_KEY is not set");

  const resp = await client.messages.create({
    model: MODEL,
    max_tokens: opts.maxTokens,
    system: opts.system,
    messages: [
      { role: "user", content: opts.user },
      { role: "assistant", content: ASSISTANT_JSON_PREFILL },
    ],
  });

  const text = resp.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("");

  const jsonText = stripToJson(ASSISTANT_JSON_PREFILL + text);
  return JSON.parse(jsonText) as T;
}
