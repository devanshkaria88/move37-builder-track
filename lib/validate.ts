// Runtime shape guards for the two Claude outputs. They THROW on drift so the API
// routes' try/catch serves the known-good cache instead of rendering broken data.

import type { Assessment, EvidencePack } from "./prompts";

const BANDS = ["Very Poor", "Poor", "Fair", "Good", "Excellent"];

function isStr(v: unknown): v is string {
  return typeof v === "string" && v.length > 0;
}

export function validateAssessment(v: unknown): void {
  const a = v as Assessment;
  if (!a || typeof a !== "object") throw new Error("assessment: not an object");
  if (!Number.isFinite(a.score) || a.score < 0 || a.score > 999)
    throw new Error("assessment: score out of range");
  if (!BANDS.includes(a.band)) throw new Error("assessment: band not in enum");
  if (!isStr(a.score_band) || !isStr(a.headline) || !isStr(a.data_basis))
    throw new Error("assessment: missing text fields");
  if (!Array.isArray(a.key_factors) || a.key_factors.length === 0)
    throw new Error("assessment: no key_factors");
  for (const f of a.key_factors)
    if (!f || !isStr(f.factor) || !isStr(f.evidence))
      throw new Error("assessment: malformed key_factor");
  if (!Array.isArray(a.risk_notes) || a.risk_notes.length === 0)
    throw new Error("assessment: no risk_notes");
}

export function validateEvidence(v: unknown): void {
  const e = v as EvidencePack;
  if (!e || typeof e !== "object") throw new Error("evidence: not an object");
  if (!isStr(e.applicant) || !isStr(e.summary) || !isStr(e.why_assessable_today))
    throw new Error("evidence: missing text fields");
  if (!isStr(e.data_basis) || !isStr(e.disclaimer))
    throw new Error("evidence: missing basis/disclaimer");
  if (!Array.isArray(e.sections) || e.sections.length === 0)
    throw new Error("evidence: no sections");
  for (const s of e.sections)
    if (!s || !isStr(s.heading) || !isStr(s.body))
      throw new Error("evidence: malformed section");
}
