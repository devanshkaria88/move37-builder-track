# Move 37 — Product Requirements (Hackathon Build)

## Event constraints (read first)
- **Event:** Move 37, Wissen AI, Imperial College London, evening of 9 June 2026 (London Tech Week). Build track.
- **Submission:** GitHub/Devpost link + short note. Due midnight 4 June. If shortlisted, **live 5-minute demo** to a panel.
- **Judge named:** Sherry List — developer advocate (15+ yrs web/JS, Microsoft for Startups CTO-in-Residence). NOT a quant. Rewards clarity, craft, and a visible "oh" moment over financial sophistication.
- **Host:** Wissen AI — global India/UK/US fintech-heavy services firm; sells "trustworthy AI" to banks. Cares about sharp builders (runs a hiring fast-track).
- **Scoring rubric (this is everything):** Insight (is the idea non-obvious AND right?) · What AI changes (is AI core, not bolted on?) · Execution (working beats promised) · Delivery (hold up under questions).
- **This is an INSIGHT contest, not a product contest.** The primary axis is non-obviousness. Build the smallest thing that makes a surprising claim visibly true.
- **Build budget:** 2–3 hours, solo, **web only**. No mobile. No auth. No database.

## The thesis (the Move 37)
A credit score is a lossy, *national* summary of raw financial behavior. The funded incumbent (Nova Credit) does cross-border credit by **translating one country's bureau score into another's** — which is why it only covers ~20 bureau-rich countries and still takes weeks.

The non-obvious turn: **AI reads the raw financial behavior directly and underwrites you in the destination country's terms with no bureau on either end.** You don't translate the score — you skip it. The credit bureau isn't infrastructure AI improves; it's a middleman AI deletes. Creditworthiness was never national. The *bureau* was.

**Who this serves that Nova can't:** the ~175 countries without mature bureaus, and thin-file people everywhere — international students, gig workers, newcomers. Including the builder, who moved to London with years of history and a UK score of zero.

**Pitch headline:** "I moved to London with seven years of financial history and a credit score of zero. Not because I'm risky — because my history doesn't fit in a British box. So I built the thing that reads the history, not the box."

## What we are NOT claiming (keeps us honest under questioning)
- We do NOT replace a regulated lender's decision. A regulated UK lender legally cannot underwrite off a foreign bank feed alone (KYC, data residency, fair lending).
- We ARE an **evidence layer**: we make a thin-file newcomer *legible* to a UK lender on day one instead of year two. We move the borrower from "invisible" to "assessable."

## The one demo moment (build everything around this)
Single screen, three panels, left → right:
1. **Left — raw reality:** a messy, realistic home-country bank statement (salary, 24 months on-time rent, utilities, phone). No score. Just behavior. *This is the input Nova can't use.*
2. **Middle — the wall:** UK creditworthiness shows **"— / No File"**. A big honest zero.
3. **Right — the resolve:** press "Assess" → AI ingests the raw transactions → a justified UK-equivalent assessment resolves: score band, the reasons in UK-lender language, and a one-page evidence pack.

**The line at the moment of resolution:** "No credit bureau was contacted. Not in my home country, not here. That whole number came from a bank statement."

That transition — zero becoming legible from raw data — IS the product. It must feel deliberate and land in under 90 seconds.

## The killer question + rehearsed answer
Q: "How is this different from Nova Credit? Isn't this illegal for a real lender?"
A: "Nova translates a bureau file into another bureau's format — they need a mature bureau on both ends, which is why it's ~20 countries and a multi-week wait. I read raw bank behavior directly, so I work for the 175 countries they can't and the thin-file people who never had a clean bureau record — students, gig workers, me. And I'm not replacing the lender's regulated decision — I give the newcomer the evidence package that makes them legible on day one instead of year two."

## Scope: in vs out
**In (the demo spine, nothing else):**
- One realistic mocked home-country transaction dataset.
- One AI assessment call: raw transactions → UK-terms creditworthiness assessment (JSON).
- Three-panel screen with the resolve animation.
- AI-generated one-page evidence pack.
- A cached-response fallback so the demo never depends on live wifi/API.

**Out (do not build, even with time left):**
- Mobile, auth, database, user accounts, settings.
- Country selector / multiple personas (one persona, told well).
- Multi-agent architecture (the problem does not need it — single Claude call with structured output).
- Real open-banking integration (mocked data is the spine; real Plaid/TrueLayer is a "what's next" talking point only).
- Polish on anything that is not the three panels.

## Definition of done
- Pressing "Assess" turns a "No File" wall into a believable, justified UK creditworthiness assessment derived only from raw transactions, with a generated evidence pack, and it runs reliably from cache if the network fails.
- The build can demo cleanly at every commit (never broken overnight).

## Map features → rubric (for the pitch)
- **Insight:** the bureau is the deletable middleman; creditworthiness was never national.
- **What AI changes:** reading raw behavior in a foreign context was not feasible before LLMs; it is the core, not bolted on.
- **Execution:** live resolve on realistic data, evidence pack generated on the spot.
- **Delivery:** the builder is the person with the problem and answers the Nova question cleanly.
