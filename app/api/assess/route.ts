import { NextResponse } from "next/server";
import { persona } from "@/lib/mockStatement";
import {
  assessmentSystemPrompt,
  assessmentUserPrompt,
  MAX_TOKENS_ASSESS,
  type Assessment,
} from "@/lib/prompts";
import { callJson } from "@/lib/claude";
import { cachedAssessment } from "@/lib/cachedAssessment";

export const runtime = "nodejs";
export const maxDuration = 60;

// POST: raw foreign transactions -> UK-terms Assessment (JSON).
// Falls back to the cached real response on any error or when the demo forces cache.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}) as { useCache?: boolean });
  const forceCache = body?.useCache === true || process.env.DEMO_FORCE_CACHE === "1";

  if (forceCache) {
    return NextResponse.json({ assessment: cachedAssessment, source: "cache" });
  }

  try {
    const assessment = await callJson<Assessment>({
      system: assessmentSystemPrompt(persona),
      user: assessmentUserPrompt(persona),
      maxTokens: MAX_TOKENS_ASSESS,
    });
    return NextResponse.json({ assessment, source: "live" });
  } catch (err) {
    console.error("[/api/assess] live call failed, serving cache:", err);
    return NextResponse.json({ assessment: cachedAssessment, source: "cache" });
  }
}
