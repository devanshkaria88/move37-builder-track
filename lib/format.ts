// Small display helpers shared by the panels.

// Indian rupees group in lakh/crore (en-IN); other currencies use plain thousands.
function groupLocale(currency: string): string {
  return currency === "INR" ? "en-IN" : "en-US";
}

/** Format an amount with the persona's currency symbol and correct digit grouping. */
export function money(symbol: string, amount: number, currency = "INR"): string {
  return symbol + Math.round(amount).toLocaleString(groupLocale(currency));
}

export function shortDate(iso: string): string {
  // "2025-03-18" -> "18 Mar 25"
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${String(d).padStart(2, "0")} ${months[m - 1]} ${String(y).slice(2)}`;
}

export type Weight = "strong" | "moderate" | "supporting";

export function weightStyle(weight: Weight): { dot: string; chip: string; label: string } {
  switch (weight) {
    case "strong":
      return { dot: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", label: "Strong" };
    case "moderate":
      return { dot: "bg-sky-500", chip: "bg-sky-50 text-sky-700 ring-sky-600/20", label: "Moderate" };
    default:
      return { dot: "bg-slate-400", chip: "bg-slate-100 text-slate-600 ring-slate-500/20", label: "Supporting" };
  }
}

// Colour for the score band label / accents — tuned for a light background.
export function bandColor(band: string): string {
  const b = band.toLowerCase();
  if (b.includes("excellent")) return "#059669"; // emerald-600
  if (b.includes("good")) return "#16a34a"; // green-600
  if (b.includes("fair")) return "#d97706"; // amber-600
  if (b.includes("poor") && !b.includes("very")) return "#ea580c"; // orange-600
  if (b.includes("very poor")) return "#dc2626"; // red-600
  return "#16a34a";
}

export const categoryLabel: Record<string, string> = {
  income: "Income",
  housing: "Housing",
  utilities: "Utilities",
  telecom: "Telecom",
  savings: "Savings",
  credit: "Credit",
  groceries: "Groceries",
  dining: "Dining",
  transport: "Transport",
  shopping: "Shopping",
  refund: "Refund",
  health: "Health",
  insurance: "Insurance",
  travel: "Travel",
  family: "Family",
  fees: "Fees",
};
