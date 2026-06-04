// ─────────────────────────────────────────────────────────────────────────────
// Move 37 — the spine.
//
// THREE hand-shaped personas, each ~24 months of raw home-country bank behaviour
// with NO bureau score anywhere. They give the demo an honest arc that proves the
// engine reasons rather than rubber-stamps:
//   • aarav  — India / INR   — salaried, 24 months pristine        → expect "Good"
//   • chidi  — Nigeria / NGN — freelance, variable income, gig     → expect "Fair"
//   • maria  — Philippines/PHP — thin file, real red flags         → expect "Poor"
//
// Data is generated DETERMINISTICALLY (no Math.random at module load) so the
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
  id: string;
  name: string;
  homeCountry: string;
  currency: string; // ISO-ish code, e.g. "INR"
  currencySymbol: string;
  movedTo: "UK";
  /** Short label for the selector. */
  tagline: string;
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

function monthAt(i: number): { year: number; month: number } {
  const zero = START_MONTH - 1 + i;
  const year = START_YEAR + Math.floor(zero / 12);
  const month = (zero % 12) + 1;
  return { year, month };
}

type Adder = (
  day: number,
  description: string,
  amount: number,
  type: "credit" | "debit",
  category: string,
) => void;

function makeStatement(perMonth: (i: number, add: Adder) => void, extras: (add: (i: number) => Adder) => void): Txn[] {
  const txns: Txn[] = [];
  for (let i = 0; i < MONTHS; i++) {
    const { year, month } = monthAt(i);
    const add: Adder = (day, description, amount, type, category) =>
      txns.push({ date: iso(year, month, day), description, amount, type, category });
    perMonth(i, add);
  }
  const atMonth = (i: number): Adder => {
    const { year, month } = monthAt(i);
    return (day, description, amount, type, category) =>
      txns.push({ date: iso(year, month, day), description, amount, type, category });
  };
  extras(atMonth);
  txns.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return txns;
}

// ── persona 1: Aarav (India / INR) — salaried, pristine → "Good" ──────────────
function buildAarav(): Txn[] {
  return makeStatement(
    (i, add) => {
      const salaryBase = i < 12 ? 152000 : 168000;
      add(1, "ACME TECHNOLOGIES PVT LTD — SALARY", salaryBase + vary(0, i, 350, 2), "credit", "income");
      add(3, "PRESTIGE LAKESIDE APT — RENT", 38000, "debit", "housing");
      add(4, "PRESTIGE LAKESIDE — MAINTENANCE", 3800, "debit", "housing");
      add(7, "GROWW SIP — NIFTY INDEX FUND", 15000, "debit", "savings");
      add(8, "BESCOM ELECTRICITY BILL", vary(2100, i, 800, 3), "debit", "utilities");
      add(9, "BIGBASKET GROCERIES", vary(6500, i, 2200, 4), "debit", "groceries");
      add(11, "AIRTEL POSTPAID 98•••••21", 699, "debit", "telecom");
      add(11, "ACT FIBERNET BROADBAND", 1349, "debit", "telecom");
      add(14, "SWIGGY ORDER", vary(900, i, 600, 5), "debit", "dining");
      add(18, "HDFC CREDIT CARD — AUTOPAY (FULL)", vary(21000, i, 12000, 6), "debit", "credit");
      add(20, "INDIAN OIL PETROL", vary(2400, i, 1200, 7), "debit", "transport");
      add(22, "SWIGGY INSTAMART", vary(2200, i, 1300, 8), "debit", "groceries");
      add(26, "ZOMATO ORDER", vary(750, i, 450, 9), "debit", "dining");
    },
    (m) => {
      m(5)(25, "ACME TECHNOLOGIES — DIWALI BONUS", 85000, "credit", "income");
      m(8)(12, "STAR HEALTH — ANNUAL PREMIUM", 24500, "debit", "insurance");
      m(11)(16, "CROMA — LAPTOP PURCHASE", 68990, "debit", "shopping");
      m(12)(9, "AMAZON.IN — REFUND", 4299, "credit", "refund");
      m(17)(24, "ACME TECHNOLOGIES — DIWALI BONUS", 92000, "credit", "income");
      m(20)(15, "APOLLO CLINIC — CONSULTATION", 6800, "debit", "health");
      m(22)(6, "MAKEMYTRIP — FLIGHT BLR→LHR", 41200, "debit", "travel");
    },
  );
}

// ── persona 2: Chidi (Nigeria / NGN) — freelance, variable income → "Fair" ────
function buildChidi(): Txn[] {
  return makeStatement(
    (i, add) => {
      // anchor retainer most months (two lean months with no retainer)
      if (i !== 9 && i !== 18) add(5, "DESIGNJOY — MONTHLY RETAINER", vary(640000, i, 40000, 11), "credit", "income");
      // variable project payments
      add(9 + (i % 5), "PAYSTACK — CLIENT PROJECT", vary(420000, i, 240000, 12), "credit", "income");
      if (i % 3 === 0) add(20 + (i % 6), "FLUTTERWAVE — CLIENT PAYMENT", vary(300000, i, 180000, 13), "credit", "income");
      // rent — paid, but a few days late in two months
      const lateRent = i === 7 || i === 16;
      add(lateRent ? 13 : 5, lateRent ? "LEKKI PHASE 1 — RENT (LATE)" : "LEKKI PHASE 1 — RENT", 350000, "debit", "housing");
      // utilities — prepaid electricity + generator diesel (Nigeria-specific)
      add(8, "IKEDC PREPAID ELECTRICITY", vary(22000, i, 9000, 14), "debit", "utilities");
      add(15, "GENERATOR DIESEL — 50L", vary(38000, i, 12000, 15), "debit", "utilities");
      add(11, "MTN DATA + AIRTIME", vary(15000, i, 4000, 16), "debit", "telecom");
      add(13, "SHOPRITE GROCERIES", vary(85000, i, 30000, 17), "debit", "groceries");
      add(24, "BALOGUN MARKET — FOODSTUFF", vary(45000, i, 20000, 18), "debit", "groceries");
      add(20, "TOTALENERGIES — FUEL", vary(40000, i, 15000, 19), "debit", "transport");
      // inconsistent saving (~14 of 24 months)
      if ((i * 7) % 12 < 7) add(7, "PIGGYVEST — AUTOSAVE", 100000, "debit", "savings");
      // family support most months
      if (i % 2 === 0) add(28, "TRANSFER — FAMILY SUPPORT", vary(80000, i, 20000, 20), "debit", "family");
      add(17, "JOLLOF & GRILL — DINING", vary(30000, i, 15000, 21), "debit", "dining");
    },
    (m) => {
      m(6)(22, "BIG CLIENT — BRAND PROJECT (WINDFALL)", 1850000, "credit", "income");
      m(13)(16, "SLOT — MACBOOK PRO PURCHASE", 1650000, "debit", "shopping");
      m(20)(9, "REDDINGTON HOSPITAL", 120000, "debit", "health");
      m(22)(6, "BRITISH AIRWAYS — LOS→LHR", 980000, "debit", "travel");
    },
  );
}

// ── persona 3: Maria (Philippines / PHP) — thin file, red flags → "Poor" ──────
function buildMaria(): Txn[] {
  return makeStatement(
    (i, add) => {
      const jobGap = i === 9 || i === 10 || i === 11; // ~3-month income gap
      const employer = i < 12 ? "TELEPERFORMANCE PAYROLL" : "CONCENTRIX PAYROLL";
      if (!jobGap) {
        add(15, employer, vary(13500, i, 700, 31), "credit", "income");
        add(30, employer, vary(13500, i, 700, 32), "credit", "income");
      } else {
        add(18, "FREELANCE — ONLINE GIG", vary(4500, i, 2200, 33), "credit", "income");
      }
      if (i % 5 === 0) add(22, "SHOPEE — SELLER PAYOUT", vary(2800, i, 1500, 34), "credit", "income");

      // rent — TWO missed months (8, 15), arrears repaid late after each; many late
      if (i === 8 || i === 15) {
        // missed entirely
      } else if (i === 9 || i === 16) {
        add(9, "SHARED CONDO — RENT (incl. ARREARS, LATE)", 24000, "debit", "housing");
      } else {
        const late = [2, 5, 12, 18, 21].includes(i);
        add(late ? 12 + (i % 5) : 5, late ? "SHARED CONDO — RENT (LATE)" : "SHARED CONDO — RENT", 12000, "debit", "housing");
      }

      // multiple overlapping payday / consumer lenders, with a rollover (heavy red flag)
      add(7, "HOME CREDIT — INSTALLMENT", 3500, "debit", "credit");
      if (i === 3) add(2, "CASHALO — LOAN DISBURSEMENT", 10000, "credit", "credit");
      if (i >= 3 && i <= 8) add(20, "CASHALO — REPAYMENT", 2400, "debit", "credit");
      if (i === 7) add(3, "JUANHAND — LOAN DISBURSEMENT", 8000, "credit", "credit");
      if (i >= 7 && i <= 13) add(25, "JUANHAND — REPAYMENT (high interest)", 2100, "debit", "credit");
      if (i === 14) add(4, "CASHALO — LOAN DISBURSEMENT (ROLLOVER)", 12000, "credit", "credit");
      if (i >= 14 && i <= 20) add(20, "CASHALO — REPAYMENT", 2900, "debit", "credit");

      // overdraft + bounced auto-debit fees (heavy red flags)
      if ([5, 9, 14, 19, 22].includes(i)) add(27, "BANK OVERDRAFT FEE", 500, "debit", "fees");
      if (i === 8 || i === 15) add(6, "AUTO-DEBIT RETURNED — INSUFFICIENT FUNDS", 350, "debit", "fees");

      add(10, "MERALCO ELECTRICITY", vary(2200, i, 900, 35), "debit", "utilities");
      if (i === 11) add(19, "MERALCO — RECONNECTION FEE", 1200, "debit", "fees");
      add(11, "GLOBE — PREPAID LOAD", vary(700, i, 250, 36), "debit", "telecom");
      add(9, "PUREGOLD GROCERIES", vary(5200, i, 1800, 37), "debit", "groceries");
      add(16, "JOLLIBEE — FOOD", vary(850, i, 450, 38), "debit", "dining");
      add(21, "GRAB — TRANSPORT", vary(1400, i, 700, 39), "debit", "transport");
      // no meaningful savings buffer
    },
    (m) => {
      m(6)(14, "SM APPLIANCE — PHONE (12-MO INSTALLMENT)", 8000, "debit", "shopping");
      m(17)(8, "HOSPITAL — EMERGENCY (UNINSURED)", 11500, "debit", "health");
      m(22)(6, "PHILIPPINE AIRLINES — MNL→LON", 38000, "debit", "travel");
    },
  );
}

// ── personas ──────────────────────────────────────────────────────────────────

export const personas: Persona[] = [
  {
    id: "aarav",
    name: "Aarav Sharma",
    homeCountry: "India",
    currency: "INR",
    currencySymbol: "₹",
    movedTo: "UK",
    tagline: "Bengaluru software engineer · salaried, 24 months pristine",
    fxAnchor: "approximately ₹105 = £1 (so ₹100,000 ≈ £950)",
    context:
      "Software engineer in Bengaluru for 7 years, relocated to London in 2026. Full home-country bank history, zero UK credit file.",
    openingBalance: 214500,
    transactions: buildAarav(),
  },
  {
    id: "chidi",
    name: "Chidi Okeke",
    homeCountry: "Nigeria",
    currency: "NGN",
    currencySymbol: "₦",
    movedTo: "UK",
    tagline: "Lagos freelance designer · variable gig income",
    fxAnchor: "approximately ₦2,000 = £1 (so ₦1,000,000 ≈ £500)",
    context:
      "Self-employed product designer in Lagos with multiple clients and irregular pay, relocating to London in 2026. Nigeria has no mature consumer credit bureau; he has no UK file.",
    openingBalance: 1250000,
    transactions: buildChidi(),
  },
  {
    id: "maria",
    name: "Maria Santos",
    homeCountry: "Philippines",
    currency: "PHP",
    currencySymbol: "₱",
    movedTo: "UK",
    tagline: "Manila BPO worker · thin file, some red flags",
    fxAnchor: "approximately ₱72 = £1 (so ₱10,000 ≈ £139)",
    context:
      "Early-career call-centre worker in Manila with modest, volatile income and a thin, stressed financial file, moving to London in 2026. No UK credit history.",
    openingBalance: 3000,
    transactions: buildMaria(),
  },
];

/** Look up a persona by id, defaulting to the first. */
export function getPersona(id?: string): Persona {
  return personas.find((p) => p.id === id) ?? personas[0];
}

/** Back-compat default (the hero persona). */
export const persona = personas[0];
