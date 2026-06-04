import type { Persona } from "@/lib/mockStatement";
import { money, shortDate, categoryLabel } from "@/lib/format";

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
    <section className="card-elev flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* panel label */}
      <div className="border-b border-slate-100 px-5 py-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-300" />
          Raw reality · the input
        </div>
      </div>

      {/* statement header */}
      <div className="px-5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-base font-semibold tracking-tight text-slate-900">
              Bharat National Bank
            </div>
            <div className="text-xs text-slate-500">
              Savings A/C ••• 4821 · {persona.name}
            </div>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-right">
            <div className="font-mono text-xs font-medium text-slate-700">
              {persona.currency} {persona.currencySymbol}
            </div>
            <div className="text-[10px] text-slate-400">home currency</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span>{persona.homeCountry}</span>
          <span className="text-slate-300">·</span>
          <span>{fromD} → {toD}</span>
          <span className="text-slate-300">·</span>
          <span>{persona.transactions.length} transactions</span>
        </div>
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
          Raw transaction behaviour only — no credit score is attached to this file. This is
          exactly what a bureau-translation service like Nova Credit cannot use.
        </p>
      </div>

      {/* column header */}
      <div className="mt-4 grid grid-cols-[64px_1fr_auto] gap-3 border-b border-slate-100 px-5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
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
              className="grid grid-cols-[64px_1fr_auto] items-center gap-3 rounded-lg px-3 py-2 transition-colors duration-150 hover:bg-slate-50"
            >
              <span className="font-mono text-[11px] text-slate-400">{shortDate(t.date)}</span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] text-slate-800">{t.description}</span>
                {t.category && (
                  <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    {categoryLabel[t.category] ?? t.category}
                  </span>
                )}
              </span>
              <span className="text-right">
                <span
                  className={`block font-mono text-[13px] font-medium tabular-nums ${
                    credit ? "text-emerald-600" : "text-slate-700"
                  }`}
                >
                  {credit ? "+" : "−"}
                  {money(persona.currencySymbol, t.amount, persona.currency)}
                </span>
                <span
                  className={`block font-mono text-[10px] tabular-nums ${
                    t.balance < 0 ? "text-rose-500" : "text-slate-400"
                  }`}
                >
                  {money(persona.currencySymbol, t.balance, persona.currency)}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      {/* footer */}
      <div className="border-t border-slate-100 px-5 py-2.5 text-[10px] text-slate-400">
        FX anchor: {persona.fxAnchor}
      </div>
    </section>
  );
}
