# Move 37 — Technical Context

## Stack (locked — do not deviate)
- **Framework:** Next.js (App Router, TypeScript).
- **Styling:** Tailwind. shadcn/ui only if it doesn't slow the build; plain components are fine.
- **AI:** Anthropic Claude via official SDK (`@anthropic-ai/sdk`), called from a server-side API route. Model: a current Claude model. `max_tokens` generous enough for the assessment + evidence pack.
- **No database. No auth. No state library.** React local state only. One screen.
- **API key:** from `.env.local` as `ANTHROPIC_API_KEY` (already gitignored). Never expose client-side; all Claude calls go through the Next.js route handler.

## Architecture (deliberately minimal)
```
app/
  page.tsx                  # the single three-panel screen
  api/assess/route.ts       # POST: transactions -> UK assessment JSON
  api/evidence/route.ts     # POST: assessment -> one-page lender evidence pack
lib/
  mockStatement.ts          # the realistic home-country transaction dataset
  cachedAssessment.ts       # pre-run response for the wifi-fail fallback
  prompts.ts                # the two prompt builders (single source of truth)
components/
  StatementPanel.tsx        # left: raw transactions rendered as a statement
  WallPanel.tsx             # middle: the "— / No File" UK wall
  AssessmentPanel.tsx       # right: resolve animation + result + evidence pack
```
**One Claude call per action. NOT multi-agent.** The problem is single-shot reasoning over a transaction set; a single structured call is simpler, more reliable, and easier to defend on stage.

## The mock data (the spine — make it believable)
`lib/mockStatement.ts` exports one persona's ~24 months of home-country bank transactions. Hand-craft it to *look real*:
- Regular monthly **salary** deposits (consistent employer name, consistent amount, slight variation ok).
- **Rent** paid on the same day each month for 24 months (this is the strongest signal — on-time recurring obligation).
- **Utilities** + a **phone plan** (recurring, on-time).
- A couple of normal-life irregularities (a refund, a one-off larger purchase) so it doesn't look synthetic.
- Home currency (e.g. INR) with realistic amounts. Include a `currency` field and approximate FX note so the UK-terms translation is grounded.

Shape (keep it simple):
```ts
type Txn = { date: string; description: string; amount: number; type: 'credit' | 'debit'; category?: string };
export const persona = { name: string; homeCountry: string; currency: string; movedTo: 'UK'; transactions: Txn[] };
```

## The assessment call contract (`/api/assess`)
System prompt role: **"You are a UK credit underwriter. You are given raw foreign bank-account transactions and NO credit bureau file. Assess this person's creditworthiness in UK lending terms based solely on observed financial behavior."**

Instruct Claude to return **ONLY valid JSON, no prose, no markdown fences**, matching:
```ts
type Assessment = {
  score_band: string;        // e.g. "Equivalent to UK 'Good' (≈660–720)"
  headline: string;          // one-line plain-English verdict
  key_factors: { factor: string; evidence: string; weight: 'strong' | 'moderate' | 'supporting' }[];
  risk_notes: string[];      // honest caveats a real underwriter would flag
  data_basis: string;        // explicitly: which raw behaviors drove this, and that NO bureau was used
};
```
Parsing: strip any accidental ```json fences, `JSON.parse` inside try/catch. On parse failure, fall back to the cached assessment rather than showing an error in a demo.

## The evidence pack call (`/api/evidence`)
Input: the `Assessment` + persona. Output: a one-page, lender-ready written case (markdown or structured text) that a newcomer could hand to a UK lender — payment-history summary, income stability, the explicit statement that this is derived from raw transaction behavior with no bureau file, and a short "why this applicant is assessable today" paragraph. Render it so it looks like a handable document.

## The fallback (non-negotiable for a live demo)
- Pre-run the full happy path ONCE during the build and save the real response into `lib/cachedAssessment.ts`.
- Add a simple flag (env var or a UI toggle) so the demo can replay from cache instantly if conference wifi or the API hangs.
- "Working beats promised" — but a live call that stalls in front of judges loses. Cached-but-real is the safe default; go live only if the room's connection is solid.

## Build order (prove the risky part first)
1. **Hour 1:** `mockStatement.ts` + `/api/assess` + `prompts.ts`. Verify Claude returns believable, parseable JSON from raw transactions. **Do not touch UI until this works.** If JSON isn't reliably parseable, fix it at minute 30, not at the demo.
2. **Hour 2:** the three-panel screen. Make the right-panel resolve transition feel deliberate (count-up / staged reveal). The resolving number is the moment the room reacts.
3. **Hour 3:** `/api/evidence` + render the pack. Then pre-run and cache the fallback. Cut everything else.

## Guardrails for the agent
- Honesty framing matters: the product is an **evidence layer**, not a replacement for a regulated lender's decision. Keep that distinction in any generated copy.
- Do not add a country picker, multiple personas, charts, or settings. One persona, three panels, two calls.
- Keep the home→UK FX/translation grounded (don't let Claude invent absurd equivalences); give it the currency and a rough FX anchor in the prompt.
