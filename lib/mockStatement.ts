// ─────────────────────────────────────────────────────────────────────────────
// Move 37 — the spine.
//
// One real-looking persona: ~24 months of home-country (India / INR) bank
// transactions. This is the INPUT Nova Credit cannot use — there is no bureau
// score anywhere in here, just raw behaviour. The whole demo rests on this
// looking like a genuine bank statement, so it is hand-shaped: a consistent
// salary, rent paid on the same day for 24 months, recurring utilities, a
// monthly SIP (disciplined saving), a credit card paid in full every cycle, and
// a few normal-life irregularities (a Diwali bonus, a refund, a big one-off
// purchase, a relocation flight) so it never looks synthetic.
//
// The data is generated DETERMINISTICALLY (no Math.random at module load) so the
// statement the judges see always matches the cached assessment exactly.
// ─────────────────────────────────────────────────────────────────────────────

export type Txn = {
  date: string; // ISO YYYY-MM-DD
  description: string;
  amount: number; // always positive; direction is in `type`
  type: "credit" | "debit";
  category?: string;
};

export type Persona = {
  name: string;
  homeCountry: string;
  currency: string; // ISO-ish code, e.g. "INR"
  currencySymbol: string;
  movedTo: "UK";
  /** Rough FX anchor handed to Claude so it grounds the UK-terms translation. */
  fxAnchor: string;
  /** One-line human context that frames the demo without leaking a verdict. */
  context: string;
  openingBalance: number;
  transactions: Txn[];
};

// ── deterministic helpers ───────────────────────────────────────────────────

/** Deterministic pseudo-variation in [-spread, +spread], stable per (i, salt). */
function vary(base: number, i: number, spread: number, salt = 1): number {
  const t = Math.sin((i + 1) * 12.9898 * salt + salt * 78.233) * 43758.5453;
  const frac = t - Math.floor(t); // 0..1
  return Math.round(base + (frac * 2 - 1) * spread);
}

function iso(year: number, month1to12: number, day: number): string {
  const mm = String(month1to12).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

// 24 months, May 2024 → April 2026 inclusive.
const START_YEAR = 2024;
const START_MONTH = 5;
const MONTHS = 24;

function monthAt(i: number): { year: number; month: number; label: string } {
  const zero = START_MONTH - 1 + i;
  const year = START_YEAR + Math.floor(zero / 12);
  const month = (zero % 12) + 1;
  const label = new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return { year, month, label };
}

// ── statement generation ────────────────────────────────────────────────────

function buildTransactions(): Txn[] {
  const txns: Txn[] = [];
  const add = (
    year: number,
    month: number,
    day: number,
    description: string,
    amount: number,
    type: "credit" | "debit",
    category: string,
  ) => txns.push({ date: iso(year, month, day), description, amount, type, category });

  for (let i = 0; i < MONTHS; i++) {
    const { year, month } = monthAt(i);

    // Salary — consistent employer, small net-pay wobble, one appraisal at 12mo.
    const salaryBase = i < 12 ? 152000 : 168000;
    add(year, month, 1, "ACME TECHNOLOGIES PVT LTD — SALARY", salaryBase + vary(0, i, 350, 2), "credit", "income");

    // Rent — same payee, SAME DAY, 24 months on time. The strongest signal.
    add(year, month, 3, "PRESTIGE LAKESIDE APT — RENT", 38000, "debit", "housing");

    // Apartment maintenance — recurring.
    add(year, month, 4, "PRESTIGE LAKESIDE — MAINTENANCE", 3800, "debit", "housing");

    // Monthly SIP — disciplined saving, never skipped.
    add(year, month, 7, "GROWW SIP — NIFTY INDEX FUND", 15000, "debit", "savings");

    // Electricity — recurring, variable.
    add(year, month, 8, "BESCOM ELECTRICITY BILL", vary(2100, i, 800, 3), "debit", "utilities");

    // Groceries — variable.
    add(year, month, 9, "BIGBASKET GROCERIES", vary(6500, i, 2200, 4), "debit", "groceries");

    // Mobile + broadband — recurring, on time.
    add(year, month, 11, "AIRTEL POSTPAID 98•••••21", 699, "debit", "telecom");
    add(year, month, 11, "ACT FIBERNET BROADBAND", 1349, "debit", "telecom");

    // Dining.
    add(year, month, 14, "SWIGGY ORDER", vary(900, i, 600, 5), "debit", "dining");

    // Credit card — autopay, FULL balance. Excellent revolving-credit signal.
    add(year, month, 18, "HDFC CREDIT CARD — AUTOPAY (FULL)", vary(21000, i, 12000, 6), "debit", "credit");

    // Fuel / transport.
    add(year, month, 20, "INDIAN OIL PETROL", vary(2400, i, 1200, 7), "debit", "transport");

    // Quick-commerce top-up.
    add(year, month, 22, "SWIGGY INSTAMART", vary(2200, i, 1300, 8), "debit", "groceries");

    // Dining again.
    add(year, month, 26, "ZOMATO ORDER", vary(750, i, 450, 9), "debit", "dining");
  }

  // ── normal-life irregularities (specific months) ──────────────────────────
  const m = (i: number) => monthAt(i);

  const oct24 = m(5);
  add(oct24.year, oct24.month, 25, "ACME TECHNOLOGIES — DIWALI BONUS", 85000, "credit", "income");

  const jan25 = m(8);
  add(jan25.year, jan25.month, 12, "STAR HEALTH — ANNUAL PREMIUM", 24500, "debit", "insurance");

  const apr25 = m(11);
  add(apr25.year, apr25.month, 16, "CROMA — LAPTOP PURCHASE", 68990, "debit", "shopping");

  const may25 = m(12);
  add(may25.year, may25.month, 9, "AMAZON.IN — REFUND", 4299, "credit", "refund");

  const oct25 = m(17);
  add(oct25.year, oct25.month, 24, "ACME TECHNOLOGIES — DIWALI BONUS", 92000, "credit", "income");

  const jan26 = m(20);
  add(jan26.year, jan26.month, 15, "APOLLO CLINIC — CONSULTATION", 6800, "debit", "health");

  // The relocation itself — a quiet narrative beat: this is the person moving to London.
  const mar26 = m(22);
  add(mar26.year, mar26.month, 6, "MAKEMYTRIP — FLIGHT BLR→LHR", 41200, "debit", "travel");

  // Sort chronologically (oldest first); stable for same-day ordering.
  txns.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return txns;
}

export const persona: Persona = {
  name: "Aarav Sharma",
  homeCountry: "India",
  currency: "INR",
  currencySymbol: "₹",
  movedTo: "UK",
  fxAnchor: "approximately ₹105 = £1 (so ₹100,000 ≈ £950)",
  context:
    "Software engineer in Bengaluru for 7 years, relocated to London in 2026. Full home-country bank history, zero UK credit file.",
  openingBalance: 214500,
  transactions: buildTransactions(),
};

// Small conveniences for the UI / prompts.
export const txnCount = persona.transactions.length;
export const statementPeriod = {
  from: persona.transactions[0]?.date ?? "",
  to: persona.transactions[persona.transactions.length - 1]?.date ?? "",
};
