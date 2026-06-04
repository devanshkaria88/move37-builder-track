# Claude Code — Build Prompt (paste this)

> Paste everything below the line into Claude Code from the repo root.
> It references `context/PRD.md` and `context/TECH_CONTEXT.md` — read those first.

---

Read `context/PRD.md` and `context/TECH_CONTEXT.md` in full before writing any code. They are the source of truth. Also check `context/last_update.md` per `CLAUDE.md` before starting.

You are building **Move 37**: a web demo for a London hackathon judged on *non-obvious insight*. The thesis: cross-border credit today works by translating one country's bureau score into another's (Nova Credit), which only covers ~20 bureau-rich countries. We do the non-obvious thing instead — **read raw foreign bank-transaction behavior directly and produce a UK-terms creditworthiness assessment with NO credit bureau on either end.** The bureau is a middleman AI deletes. We are an *evidence layer* that makes a thin-file newcomer legible to a UK lender on day one — we do NOT replace a regulated lender's decision.

This is a 2–3 hour solo build. Web only. No mobile, no auth, no database, no multi-agent. One screen, two server-side Claude calls. Build the minimum that makes the insight visibly true.

**Stack:** Next.js (App Router, TS) + Tailwind + `@anthropic-ai/sdk`. Claude is called only from server-side route handlers. Key is `ANTHROPIC_API_KEY` in `.env.local` (gitignored).

**Build in this exact order. Do not start the UI until step 2 produces believable, parseable JSON.**

1. **Data + assessment engine (do this first, verify before moving on):**
   - Create `lib/mockStatement.ts` with ONE realistic persona: ~24 months of home-country bank transactions (consistent monthly salary, rent paid on time for 24 months, utilities, phone plan, a couple of normal irregularities). Use a real home currency (e.g. INR) with a `currency` field. Follow the `Txn` / `persona` shape in TECH_CONTEXT.
   - Create `lib/prompts.ts` with the assessment prompt builder. System role: a UK credit underwriter given raw foreign transactions and NO bureau file, assessing creditworthiness in UK terms from observed behavior only. Ground it with the persona's currency and a rough FX anchor. Demand **only valid JSON** (no prose, no markdown fences) matching the `Assessment` type in TECH_CONTEXT.
   - Create `app/api/assess/route.ts` (POST): takes the persona transactions, calls Claude, strips any accidental code fences, `JSON.parse` in try/catch, returns the `Assessment`.
   - **Verify:** call the route, confirm Claude returns believable, reliably parseable JSON. If parsing is flaky, fix the prompt now.

2. **The three-panel screen** (`app/page.tsx` + components):
   - Left (`StatementPanel`): render the raw transactions as a clean bank statement. No score — just behavior.
   - Middle (`WallPanel`): UK creditworthiness as a big honest **"— / No File"**.
   - Right (`AssessmentPanel`): an "Assess" button → loading → the resolved assessment (score band, key factors with evidence, honest risk notes, and a `data_basis` line stating no bureau was used). Make the resolve transition feel **deliberate** — a count-up or staged reveal. This transition is the moment the room reacts; it must read as "zero became legible from raw data."

3. **Evidence pack + fallback:**
   - Create `app/api/evidence/route.ts` (POST): takes the `Assessment` + persona, returns a one-page lender-ready written case (payment history, income stability, explicit "derived from raw transactions, no bureau file," and a "why assessable today" paragraph). Render it in `AssessmentPanel` so it looks like a handable document.
   - **Then pre-run the full happy path once and save the real response into `lib/cachedAssessment.ts`.** Add a simple flag (env var or UI toggle) so the demo replays from cache instantly if wifi/API fails. This is required — a stalled live call loses the demo.

**Hard constraints:**
- Single Claude call per action. NOT multi-agent.
- No country picker, no multiple personas, no charts, no settings — one persona, three panels, two calls.
- Keep all generated copy honest: evidence layer, not a replacement for a regulated lender.
- The app must demo cleanly at every commit — never leave it broken.

When done: confirm that pressing "Assess" turns the "No File" wall into a believable UK assessment derived only from raw transactions, generates the evidence pack, and still works from cache with the network off. Then update `context/last_update.md` per the repo convention.
