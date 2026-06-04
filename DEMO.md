# Move 37 — demo run sheet

## Run it
```bash
npm run dev          # http://localhost:3000 (or :3001 if 3000 is busy)
```
Put a real key in `.env.local` (`ANTHROPIC_API_KEY=sk-ant-...`) to go live. Without one,
the app still works — it serves the cached real responses.

## The source toggle (top-right)
- **Live AI** — calls Claude live for both the assessment and the evidence pack.
- **Cached** — replays the frozen real responses instantly, works with the network off.

There's a corner badge on the right panel after it resolves: **live AI** (green) or
**from cache** (amber). If the live call ever errors or hangs (~35s), it falls back to
cache automatically and the badge tells the truth. **On stage, point at the badge, not
the toggle, when you say "this was live."**

Safest for a noisy conference room: flip to **Cached** before you present. It's the same
real output, just instant.

To re-freeze the cache from a fresh live run (with the dev server up + a real key):
```bash
node scripts/prerun.mjs        # verifies the live JSON parses, writes lib/cachedAssessment.ts
```

## The 90-second script
1. **Left panel** — "This is a real person's bank history from India. Salary, rent paid on
   the 3rd every month for two years, utilities, a credit card always cleared in full. No
   credit score anywhere on it. This is exactly the raw behaviour Nova Credit *can't* use —
   they need a bureau file on both ends."
2. **Middle panel** — "Here's what a UK lender sees today: nothing. No file. He's invisible —
   not because he's risky, because his history doesn't fit in a British box."
3. **Right panel** — press **Assess**. Let the staged read run. The number counts up.
   "No credit bureau was contacted — not at home, not here. **That number came from a bank
   statement.**" Watch the middle wall strike through to *now legible →*.
4. Scroll the factors / honest risk notes. Hit **Generate lender evidence pack** → "and here's
   the one-page case he hands a UK lender on day one instead of year two."

## The killer question
**Q: How is this different from Nova Credit? Isn't this illegal for a real lender?**
A: "Nova translates a bureau file into another bureau's format — they need a mature bureau on
both ends, which is why it's ~20 countries. I read raw bank behaviour directly, so I work for
the 175 countries they can't and the thin-file people who never had a clean bureau record —
students, gig workers, me. And I'm not replacing the lender's regulated decision — I give the
newcomer the evidence package that makes them legible on day one. It's an evidence layer, not
a lender."

## What's mocked vs real
- **Mocked:** the bank statement (one hand-shaped persona, deterministic).
- **Real:** the Claude reasoning over it — assessment + evidence pack, single structured call each.
- **"What's next":** swap the mock for a real open-banking feed (Plaid / TrueLayer). Talking point only.
