import { NextResponse } from "next/server";
import { getPersona } from "@/lib/mockStatement";
import {
  assessmentSystemPrompt,
  assessmentUserPrompt,
  MAX_TOKENS_ASSESS,
  type Assessment,
} from "@/lib/prompts";
import { callJson } from "@/lib/claude";
import { validateAssessment } from "@/lib/validate";
import { cachedById } from "@/lib/cachedAssessment";

export const runtime = "nodejs";
export const maxDuration = 120;

// POST: { personaId } -> UK-terms Assessment (JSON) from that persona's raw transactions.
// Falls back to the cached real response on any error or when the demo forces cache.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    personaId?: string;
    useCache?: boolean;
  };
  const persona = getPersona(body?.personaId);
  const cached = (cachedById[persona.id] ?? cachedById.aarav).assessment;
  const forceCache = body?.useCache === true || process.env.DEMO_FORCE_CACHE === "1";

  if (forceCache) {
    return NextResponse.json({ assessment: cached, source: "cache" });
  }

  try {
    const assessment = await callJson<Assessment>({
      system: assessmentSystemPrompt(persona),
      user: assessmentUserPrompt(persona),
      maxTokens: MAX_TOKENS_ASSESS,
      validate: validateAssessment,
    });
    return NextResponse.json({ assessment, source: "live" });
  } catch (err) {
    console.error("[/api/assess] live call failed, serving cache:", err);
    return NextResponse.json({ assessment: cached, source: "cache" });
  }
}
