# Move 37 — Creditworthiness without a bureau

> *"I moved to London with seven years of financial history and a credit score of zero. Not because I'm risky — because my history doesn't fit in a British box. So I built the thing that reads the history, not the box."*

**Move 37** reads a newcomer's **raw foreign bank-transaction behaviour** and produces a **UK-terms creditworthiness assessment — with no credit bureau on either end.**

![Move 37 — the three-panel screen](docs/screenshots/overview.png)

---

## The insight (the "Move 37")

A credit score is a lossy, **national** summary of raw financial behaviour. The funded incumbent (Nova Credit) does cross-border credit by **translating one country's bureau score into another's** — which is why it needs a mature bureau on *both ends* and only covers ~20 countries.

The non-obvious turn: **AI reads the raw behaviour directly and underwrites you in the destination country's terms — skipping the bureau entirely.** You don't translate the score; you delete the middleman.

> Creditworthiness was never national. The **bureau** was.

This serves the ~175 countries without mature bureaus, and thin-file people everywhere — international students, gig workers, newcomers.

**We are an evidence layer, not a lender.** A regulated UK lender legally cannot underwrite off a foreign bank feed alone (KYC, data residency, fair lending). Move 37 makes a thin-file newcomer **legible on day one instead of year two** — it does not replace the lender's regulated decision.

---

## How it works — one screen, three panels

| Panel | What it shows |
|-------|---------------|
| **Left — raw reality** | A real-looking home-country bank statement (salary, rent, utilities, credit). No score — just behaviour. *This is the input Nova can't use.* |
| **Middle — the wall** | UK creditworthiness today: a big honest **"— / No File"**. To a UK lender, this person is invisible. |
| **Right — the resolve** | Press **Assess** → one AI read of the raw transactions → a UK-equivalent score (count-up), key factors with evidence, honest risk notes, and a one-page **lender evidence pack**. |

The line at the moment of resolution: **"No credit bureau was contacted — not at home, not here. That number came from a bank statement."**

---

## It reasons — it doesn't rubber-stamp

The same engine runs on three very different applicants and returns **honestly different verdicts** — different countries, different currencies, different risk:

### 1. Aarav Sharma — India (INR) · salaried, 24 months pristine → **Good (921)**
![Aarav — Good](docs/screenshots/aarav.png)

### 2. Chidi Okeke — Nigeria (NGN) · freelance designer, variable gig income → **Good (891)**
A self-employed applicant with no salary and no bureau anywhere — still demonstrably creditworthy from behaviour alone. Exactly the person Nova can't see.
![Chidi — Good](docs/screenshots/chidi.png)

### 3. Maria Santos — Philippines (PHP) · thin file, real red flags → **Poor (615)**
Rolling payday loans, two missed rent months, returned payments, sustained overdraft. The engine flags the risk honestly — it is not a yes-machine.
![Maria — Poor](docs/screenshots/maria.png)

### The evidence pack
A lender-ready, one-page written case generated on the spot — payment history, income stability, an explicit "why assessable today", and a clear "derived from raw transactions, no bureau file" basis.
![Lender evidence pack](docs/screenshots/evidence.png)

---

## What's real vs mocked

- **Mocked:** the bank statements — three hand-shaped, deterministic personas (so the demo is reproducible).
- **Real:** the Claude reasoning over them — a single structured call for the assessment, and one for the evidence pack. No bureau is contacted, here or abroad.
- **What's next:** swap the mock for a real open-banking feed (Plaid / TrueLayer). The reasoning layer is unchanged.

---

## Tech

- **Next.js 16** (App Router, TypeScript) · **React 19** · **Tailwind v4** · **IBM Plex** type
- **Anthropic Claude** (`@anthropic-ai/sdk`) — Sonnet 4.6, called only from server-side route handlers
- **Two single structured calls** (not multi-agent): `/api/assess` and `/api/evidence`
- Runtime **JSON validators** + a **per-persona cache fallback** so the demo never breaks on stage

```
app/
  page.tsx                  # the single three-panel screen + persona selector
  api/assess/route.ts       # POST: personaId -> UK assessment JSON
  api/evidence/route.ts     # POST: assessment -> one-page lender evidence pack
lib/
  mockStatement.ts          # 3 deterministic personas (IN / NG / PH)
  prompts.ts                # the two prompt builders (single source of truth)
  claude.ts                 # server-only Claude call + robust JSON handling
  validate.ts               # runtime shape guards (drift -> cache fallback)
  cachedAssessment.ts       # frozen REAL responses, keyed by persona
components/                 # StatementPanel · WallPanel · AssessmentPanel
scripts/prerun.mjs          # re-freeze the cache from a live run
```

---

## Run it locally

```bash
npm install
cp .env.local.example .env.local   # then add your key (see below)
npm run dev                        # http://localhost:3000
```

Set your Anthropic key in `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
```

**Source toggle (top-right):**
- **Live AI** — calls Claude live for both steps (~30–50s; the model reasons over ~300 transactions).
- **Cached** — replays the frozen **real** responses instantly; works with the network off. This is the default and the safe choice for a live demo. A badge on the result honestly shows `live AI` vs `from cache`.

The app degrades gracefully: if a live call errors, times out, or drifts off-schema, it automatically serves the cached real response.

To re-freeze the cache from a fresh live run (dev server up + a real key):

```bash
node scripts/prerun.mjs
```

---

## The question you'll get asked

**"How is this different from Nova Credit? Isn't this illegal for a real lender?"**

> Nova translates a bureau file into another bureau's format — they need a mature bureau on both ends, which is why it's ~20 countries. We read raw bank behaviour directly, so we work for the 175 countries they can't and the thin-file people who never had a clean bureau record — students, gig workers, newcomers. And we're not replacing the lender's regulated decision — we give the newcomer the evidence package that makes them legible on day one. **It's an evidence layer, not a lender.**

---

<sub>Built for Move 37 (Wissen AI, Imperial College London). Evidence layer — makes a thin-file newcomer legible to a UK lender; does not replace a regulated lender's decision.</sub>
