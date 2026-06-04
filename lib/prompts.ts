// ─────────────────────────────────────────────────────────────────────────────
// Move 37 — prompt builders (single source of truth for both Claude calls).
//
// Call 1 (/api/assess):   raw foreign transactions -> UK-terms Assessment (JSON)
// Call 2 (/api/evidence): Assessment + persona      -> one-page EvidencePack (JSON)
//
// Both calls demand ONLY valid JSON via a strict system instruction ("begin with
// {, no prose, no fences"). The route then runs stripToJson() + a runtime validator,
// so anything that drifts off-schema falls back to the cache instead of the screen.
// ─────────────────────────────────────────────────────────────────────────────

import type { Persona, Txn } from "./mockStatement";
import { money } from "./format";

/**
 * Sonnet 4.6: current, excellent at structured JSON extraction, and fast enough
 * (~5-12s) that the live "Assess" call is viable on stage. Opus 4.8 produced the
 * same quality here but ran 20-35s — too slow for a live demo, and the cache covers
 * the safety case anyway.
 */
export const MODEL = "claude-sonnet-4-6";

export const MAX_TOKENS_ASSESS = 3200;
export const MAX_TOKENS_EVIDENCE = 2600;

// ── output contracts ─────────────────────────────────────────────────────────

export type Assessment = {
  score: number; // 0..scale_max — the count-up target on screen
  scale_max: number; // 999 (Experian-style UK scale)
  band: string; // short label, e.g. "Good"
  score_band: string; // full human phrase, e.g. "Good (881–960) on an Experian-style UK 0–999 scale"
  headline: string; // one-line plain-English verdict
  key_factors: {
    factor: string;
    evidence: string; // concrete, drawn from the transactions
    weight: "strong" | "moderate" | "supporting";
  }[];
  risk_notes: string[]; // honest caveats a real underwriter would flag
  data_basis: string; // which raw behaviours drove this + explicit "no bureau used"
};

export type EvidencePack = {
  applicant: string;
  prepared_for: string; // e.g. "UK lender / letting agent — affordability & credit risk"
  summary: string; // 2–3 sentence executive summary
  sections: { heading: string; body: string }[]; // payment history, income stability, ...
  why_assessable_today: string; // the key "legible on day one" paragraph
  data_basis: string; // explicit: derived from raw transaction behaviour, NO bureau file
  disclaimer: string; // evidence layer, not a regulated lender's decision
};

// ── serialisation ─────────────────────────────────────────────────────────────

/** Compact, unambiguous rendering of the statement for the model. */
function serializeTransactions(txns: Txn[], symbol: string, currency: string): string {
  return txns
    .map((t) => {
      const sign = t.type === "credit" ? "+" : "-";
      return `${t.date} | ${sign}${money(symbol, t.amount, currency)} | ${t.description}`;
    })
    .join("\n");
}

// ── call 1: assessment ────────────────────────────────────────────────────────

export function assessmentSystemPrompt(persona: Persona): string {
  return `You are a senior UK consumer-credit underwriter with 20 years of experience assessing affordability and credit risk for lenders and letting agents.

You have been handed an unusual file. The applicant is a newcomer to the UK who has NO UK credit history and NO credit-bureau record in any country — there is no Experian, Equifax, TransUnion, CIBIL or FICO score available, here or abroad. The ONLY thing you have is a raw export of their personal bank-account transactions from their home country (${persona.homeCountry}).

Your job: assess this person's creditworthiness in UK lending terms, based SOLELY on the observed financial behaviour in those transactions. You are deriving an evidence-based, UK-equivalent risk view from raw behaviour — you are NOT pulling a score from a bureau, because none exists.

How to reason like an underwriter from raw transactions:
- Recurring obligations met on time are the core signal. Rent paid on the same day every month is the closest behavioural proxy for sustaining a UK tenancy or mortgage. Utilities, telecom and insurance paid consistently reinforce reliability.
- Income: judge stability and consistency, not just size — a steady, named-employer salary across the whole period is strong.
- Revolving credit: a credit card paid in full each cycle is excellent behaviour (low utilisation risk). Note it explicitly.
- Savings discipline: regular investments/SIPs show buffer-building and forward planning.
- Affordability: look at the obligation-to-income ratio and whether the person lives within their means.
- Red flags: overdrafts, bounced/returned payments, payday loans, gambling, erratic balances. If they are ABSENT, say so — absence of red flags over 24 months is itself evidence.
- Be honest and specific. Cite concrete evidence from the data (amounts, payees, cadence).

Currency grounding: all amounts are in ${persona.currency} (${persona.currencySymbol}). Use a rough anchor of ${persona.fxAnchor} to translate into UK terms. Do not invent absurd equivalences; reason about behaviour and ratios, which transfer across currencies, more than absolute amounts.

Honesty / scope (this matters): you produce an EVIDENCE-BASED assessment that makes a thin-file newcomer legible to a UK lender. You are NOT replacing a regulated lender's final decision, and a UK lender cannot legally underwrite off a foreign bank feed alone (KYC, data residency, fair-lending checks remain the lender's job). Reflect this in the risk_notes — flag genuine limitations honestly (e.g. not bureau-verified, no UK address history, FX exposure, identity/KYC out of scope). Do not overstate.

Score the applicant on an Experian-style UK scale of 0–999, using these official band boundaries so the number and the band always agree:
- Very Poor: 0–560
- Poor: 561–720
- Fair: 721–880
- Good: 881–960
- Excellent: 961–999
Frame this clearly as a UK-EQUIVALENT estimate derived from behaviour, not a real bureau score (none exists for this applicant). Pick a score that honestly reflects the evidence; do not inflate it. CONSISTENCY RULE: derive "band" and the parenthetical range in "score_band" FROM your chosen numeric "score" using the table above — the number, the band name and the range must agree exactly. Do not upgrade the band for emphasis.

Output format — CRITICAL: respond with ONLY a single valid JSON object and nothing else. No prose, no explanation, no markdown, no code fences. Begin your response with { and end with }.

The JSON object must match exactly this shape:
{
  "score": number,        // integer 0–999, consistent with the band boundaries above
  "scale_max": 999,
  "band": string,         // one of: "Very Poor" | "Poor" | "Fair" | "Good" | "Excellent"
  "score_band": string,   // full human phrase, e.g. "Good (881–960) on an Experian-style UK 0–999 scale — a behavioural equivalent, not a bureau score"
  "headline": string,     // one-line plain-English verdict a loan officer could read aloud
  "key_factors": [        // EXACTLY 4 or 5 items, ordered strongest first; "weight" must be exactly one of the three literals below; "evidence" is one or two concise sentences citing the data
    { "factor": string, "evidence": string, "weight": "strong" | "moderate" | "supporting" }
  ],
  "risk_notes": string[], // 3 to 5 honest, concise caveats a real underwriter would flag
  "data_basis": string    // one paragraph: which specific raw behaviours drove this, and an explicit statement that NO credit bureau (home or UK) was used
}`;
}

export function assessmentUserPrompt(persona: Persona): string {
  const txns = serializeTransactions(persona.transactions, persona.currencySymbol, persona.currency);
  return `Applicant: ${persona.name}
Home country: ${persona.homeCountry} | Account currency: ${persona.currency} (${persona.currencySymbol})
Context: ${persona.context}
Statement period: ${persona.transactions[0]?.date} to ${persona.transactions[persona.transactions.length - 1]?.date} (${persona.transactions.length} transactions)
Approx. opening balance: ${money(persona.currencySymbol, persona.openingBalance, persona.currency)}

RAW BANK TRANSACTIONS (date | signed amount | description):
${txns}

Assess this applicant's creditworthiness in UK lending terms from the behaviour above. Return ONLY the JSON object.`;
}

// ── call 2: evidence pack ─────────────────────────────────────────────────────

export function evidenceSystemPrompt(persona: Persona): string {
  return `You are a UK credit underwriter writing a concise, lender-ready evidence pack — a one-page document a newcomer could hand directly to a UK lender or letting agent to support a credit or tenancy application.

The applicant (${persona.name}, recently relocated from ${persona.homeCountry}) has no UK credit file and no credit-bureau record anywhere. This pack presents the behavioural evidence drawn from their raw home-country bank transactions, already summarised in a prior assessment you are given.

Write in the measured, professional register of a real underwriting memo. Be specific and grounded in the evidence; do not invent figures beyond what the assessment supports. Currency anchor: ${persona.fxAnchor}.

Crucial honesty constraints — bake these into the document:
- State explicitly that every conclusion is derived from raw transaction behaviour, with NO credit-bureau file used in the home country or the UK.
- Frame this as an EVIDENCE LAYER that makes the applicant legible to a lender — it does NOT replace the lender's own regulated decision (KYC, affordability, fair-lending checks remain the lender's responsibility).
- Include a short, persuasive "why this applicant is assessable today" paragraph: the point that a thin-file newcomer who would normally wait a year or more to build a UK record is, on the evidence here, legible on day one.

Output format — CRITICAL: respond with ONLY a single valid JSON object and nothing else. No prose outside the JSON, no markdown fences. Begin with { and end with }.

Shape:
{
  "applicant": string,
  "prepared_for": string,            // e.g. "UK lender / letting agent — affordability & credit-risk evidence"
  "summary": string,                 // 2-3 sentence executive summary
  "sections": [                      // 3 to 5 sections; include payment history and income stability
    { "heading": string, "body": string }
  ],
  "why_assessable_today": string,    // one persuasive paragraph
  "data_basis": string,              // explicit: derived from raw transaction behaviour, no bureau file
  "disclaimer": string               // evidence layer, not a replacement for a regulated lender's decision
}`;
}

export function evidenceUserPrompt(persona: Persona, assessment: Assessment): string {
  return `Here is the prior assessment of the applicant's raw transactions (JSON):
${JSON.stringify(assessment, null, 2)}

Applicant context: ${persona.name}, ${persona.context}
Statement period: ${persona.transactions[0]?.date} to ${persona.transactions[persona.transactions.length - 1]?.date}, ${persona.transactions.length} transactions in ${persona.currency}.

Write the lender-ready evidence pack. Return ONLY the JSON object.`;
}
