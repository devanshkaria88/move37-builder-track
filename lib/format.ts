// Small display helpers shared by the panels.

const GBP_PER_INR = 1 / 105; // rough anchor: ₹105 ≈ £1

export function inr(amount: number): string {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

export function gbpApprox(inrAmount: number): string {
  const v = Math.round(inrAmount * GBP_PER_INR);
  return "£" + v.toLocaleString("en-GB");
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
      return { dot: "bg-emerald-400", chip: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/30", label: "Strong" };
    case "moderate":
      return { dot: "bg-sky-400", chip: "bg-sky-400/10 text-sky-300 ring-sky-400/30", label: "Moderate" };
    default:
      return { dot: "bg-slate-400", chip: "bg-slate-400/10 text-slate-300 ring-slate-400/30", label: "Supporting" };
  }
}

// Colour for the score band label / accents.
export function bandColor(band: string): string {
  const b = band.toLowerCase();
  if (b.includes("excellent")) return "#34d399"; // emerald-400
  if (b.includes("good")) return "#4ade80"; // green-400
  if (b.includes("fair")) return "#fbbf24"; // amber-400
  if (b.includes("poor") && !b.includes("very")) return "#fb923c"; // orange-400
  if (b.includes("very poor")) return "#f87171"; // red-400
  return "#4ade80";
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
};
