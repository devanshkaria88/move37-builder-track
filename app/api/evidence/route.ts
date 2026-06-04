import { NextResponse } from "next/server";
import { getPersona } from "@/lib/mockStatement";
import {
  evidenceSystemPrompt,
  evidenceUserPrompt,
  MAX_TOKENS_EVIDENCE,
  type Assessment,
  type EvidencePack,
} from "@/lib/prompts";
import { callJson } from "@/lib/claude";
import { validateEvidence } from "@/lib/validate";
import { cachedById } from "@/lib/cachedAssessment";

export const runtime = "nodejs";
export const maxDuration = 120;

// POST: { personaId, assessment } -> one-page lender-ready EvidencePack (JSON).
// Falls back to the cached real response on any error or when the demo forces cache.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    personaId?: string;
    assessment?: Assessment;
    useCache?: boolean;
  };
  const persona = getPersona(body?.personaId);
  const cached = (cachedById[persona.id] ?? cachedById.aarav).evidence;
  const forceCache = body?.useCache === true || process.env.DEMO_FORCE_CACHE === "1";

  if (forceCache || !body?.assessment) {
    return NextResponse.json({ evidence: cached, source: "cache" });
  }

  try {
    const evidence = await callJson<EvidencePack>({
      system: evidenceSystemPrompt(persona),
      user: evidenceUserPrompt(persona, body.assessment),
      maxTokens: MAX_TOKENS_EVIDENCE,
      validate: validateEvidence,
    });
    return NextResponse.json({ evidence, source: "live" });
  } catch (err) {
    console.error("[/api/evidence] live call failed, serving cache:", err);
    return NextResponse.json({ evidence: cached, source: "cache" });
  }
}
