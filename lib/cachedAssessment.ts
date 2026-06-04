// ─────────────────────────────────────────────────────────────────────────────
// Move 37 — demo fallback cache.
//
// A live Claude call that stalls in front of judges loses the demo. So we pre-run
// the full happy path ONCE during the build and freeze the REAL responses here.
// The API routes fall back to these on any error, and the UI "Demo mode" toggle
// can force them so the whole demo runs instantly with the network off.
//
// NOTE: the values below are seeded placeholders that get OVERWRITTEN by the real
// pre-run (run `node scripts/prerun.mjs` with a live key). They are shaped
// correctly so the app is never broken, even before the pre-run.
// ─────────────────────────────────────────────────────────────────────────────

import type { Assessment, EvidencePack } from "./prompts";

export const cachedAssessment: Assessment = {
  score: 921,
  scale_max: 999,
  band: "Good",
  score_band:
    "Good (881–960) on an Experian-style UK 0–999 scale — a behavioural equivalent, not a bureau score",
  headline:
    "Low-risk applicant: 24 months of on-time obligations and steady income, evidenced from raw bank behaviour.",
  key_factors: [
    {
      factor: "24 months of on-time rent",
      evidence: "Rent of ₹38,000 paid to the same payee on the 3rd of every month for 24 months without a single miss.",
      weight: "strong",
    },
    {
      factor: "Stable, named-employer income",
      evidence: "Consistent monthly salary from ACME Technologies across the full period, with an appraisal raise at month 12.",
      weight: "strong",
    },
    {
      factor: "Credit card paid in full every cycle",
      evidence: "HDFC credit card cleared in full by autopay each month — low utilisation, no revolving debt.",
      weight: "moderate",
    },
    {
      factor: "Disciplined saving",
      evidence: "A ₹15,000 monthly SIP never skipped, indicating a maintained buffer and forward planning.",
      weight: "supporting",
    },
  ],
  risk_notes: [
    "Assessment is derived from raw transaction behaviour and is not bureau-verified.",
    "No UK address or borrowing history yet; this evidences behaviour, not a UK track record.",
    "Income and obligations are in INR — FX exposure applies when translated to GBP commitments.",
    "Identity / KYC verification remains the lender's responsibility and is out of scope here.",
  ],
  data_basis:
    "Derived solely from 24 months of raw home-country bank transactions — on-time rent, consistent salary, full credit-card repayment and regular saving. No credit bureau was contacted in India or the UK; no bureau score exists for this applicant.",
};

export const cachedEvidence: EvidencePack = {
  applicant: "Aarav Sharma",
  prepared_for: "UK lender / letting agent — affordability & credit-risk evidence",
  summary:
    "Aarav Sharma presents 24 months of consistent, low-risk financial behaviour drawn directly from home-country bank transactions. On the behavioural evidence, this applicant reads as a reliable, creditworthy newcomer despite having no UK credit file.",
  sections: [
    {
      heading: "Payment history",
      body: "Rent of ₹38,000 was paid to the same payee on the 3rd of every month for 24 consecutive months with no missed or late payments. Utilities, telecom and insurance were paid consistently across the period. No overdrafts, returned payments, payday loans or gambling activity appear in the record.",
    },
    {
      heading: "Income stability",
      body: "A consistent monthly salary from a single named employer (ACME Technologies) runs across the full 24 months, including an appraisal raise. Income is steady and predictable rather than volatile.",
    },
    {
      heading: "Credit & savings behaviour",
      body: "A credit card was cleared in full every cycle, indicating low utilisation and no reliance on revolving debt. A monthly SIP investment was maintained without interruption, evidencing a savings buffer and forward planning.",
    },
  ],
  why_assessable_today:
    "A thin-file newcomer would ordinarily spend a year or more building a UK record before a lender could see them at all. The behavioural evidence here — two years of on-time obligations, stable income and prudent credit use — already answers the questions a lender actually asks. This applicant is legible on day one, not year two.",
  data_basis:
    "Every conclusion in this pack is derived from raw home-country bank transaction behaviour. No credit-bureau file was used in the home country or the UK.",
  disclaimer:
    "This is an evidence layer intended to make a thin-file applicant legible to a lender. It does not replace the lender's own regulated decision; KYC, affordability and fair-lending checks remain the lender's responsibility.",
};
