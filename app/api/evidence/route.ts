import { NextResponse } from "next/server";
import { persona } from "@/lib/mockStatement";
import {
  evidenceSystemPrompt,
  evidenceUserPrompt,
  MAX_TOKENS_EVIDENCE,
  type Assessment,
  type EvidencePack,
} from "@/lib/prompts";
import { callJson } from "@/lib/claude";
import { cachedEvidence } from "@/lib/cachedAssessment";

export const runtime = "nodejs";
export const maxDuration = 60;

// POST: { assessment } -> one-page lender-ready EvidencePack (JSON).
// Falls back to the cached real response on any error or when the demo forces cache.
export async function POST(req: Request) {
  const body = (await req
    .json()
    .catch(() => ({}))) as { assessment?: Assessment; useCache?: boolean };
  const forceCache = body?.useCache === true || process.env.DEMO_FORCE_CACHE === "1";

  if (forceCache || !body?.assessment) {
    return NextResponse.json({ evidence: cachedEvidence, source: "cache" });
  }

  try {
    const evidence = await callJson<EvidencePack>({
      system: evidenceSystemPrompt(persona),
      user: evidenceUserPrompt(persona, body.assessment),
      maxTokens: MAX_TOKENS_EVIDENCE,
    });
    return NextResponse.json({ evidence, source: "live" });
  } catch (err) {
    console.error("[/api/evidence] live call failed, serving cache:", err);
    return NextResponse.json({ evidence: cachedEvidence, source: "cache" });
  }
}
