import type { Persona } from "@/lib/mockStatement";
import { inr, shortDate, categoryLabel } from "@/lib/format";

export default function StatementPanel({ persona }: { persona: Persona }) {
  // Running balance, computed oldest -> newest, then shown newest first.
  let bal = persona.openingBalance;
  const withBalance = persona.transactions.map((t) => {
    bal += t.type === "credit" ? t.amount : -t.amount;
    return { ...t, balance: bal };
  });
  const rows = [...withBalance].reverse();

  const fromD = shortDate(persona.transactions[0]?.date ?? "");
  const toD = shortDate(persona.transactions[persona.transactions.length - 1]?.date ?? "");

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm">
      {/* panel label */}
      <div className="border-b border-white/10 px-5 py-3">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white/40">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-white/30" />
          Raw reality · the input
        </div>
      </div>

      {/* statement header */}
      <div className="px-5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-base font-semibold tracking-tight text-white/90">
              Bharat National Bank
            </div>
            <div className="text-xs text-white/45">
              Savings A/C ••• 4821 · {persona.name}
            </div>
          </div>
          <div className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-right">
            <div className="font-mono text-xs text-white/70">{persona.currency} {persona.currencySymbol}</div>
            <div className="text-[10px] text-white/40">home currency</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/45">
          <span>{persona.homeCountry}</span>
          <span className="text-white/20">·</span>
          <span>{fromD} → {toD}</span>
          <span className="text-white/20">·</span>
          <span>{persona.transactions.length} transactions</span>
        </div>
        <p className="mt-3 rounded-lg border border-amber-300/15 bg-amber-300/[0.04] px-3 py-2 text-[11px] leading-relaxed text-amber-200/70">
          Raw transaction behaviour only. No credit score is attached to this file —
          this is exactly what a bureau-translation service like Nova Credit cannot use.
        </p>
      </div>

      {/* column header */}
      <div className="mt-4 grid grid-cols-[64px_1fr_auto] gap-3 border-b border-white/10 px-5 pb-2 text-[10px] font-medium uppercase tracking-wider text-white/30">
        <span>Date</span>
        <span>Description</span>
        <span className="text-right">Amount · Balance</span>
      </div>

      {/* rows */}
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-2 py-1">
        {rows.map((t, i) => {
          const credit = t.type === "credit";
          return (
            <div
              key={i}
              className="grid grid-cols-[64px_1fr_auto] items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-white/[0.03]"
            >
              <span className="font-mono text-[11px] text-white/40">{shortDate(t.date)}</span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] text-white/85">{t.description}</span>
                {t.category && (
                  <span className="text-[10px] uppercase tracking-wide text-white/30">
                    {categoryLabel[t.category] ?? t.category}
                  </span>
                )}
              </span>
              <span className="text-right">
                <span
                  className={`block font-mono text-[13px] tabular-nums ${
                    credit ? "text-emerald-300" : "text-white/80"
                  }`}
                >
                  {credit ? "+" : "−"}
                  {inr(t.amount)}
                </span>
                <span className="block font-mono text-[10px] tabular-nums text-white/30">
                  {inr(t.balance)}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      {/* footer */}
      <div className="border-t border-white/10 px-5 py-2.5 text-[10px] text-white/35">
        FX anchor: {persona.fxAnchor}
      </div>
    </section>
  );
}
