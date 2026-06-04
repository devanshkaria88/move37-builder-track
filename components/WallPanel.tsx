export default function WallPanel({ resolved }: { resolved: boolean }) {
  return (
    <section
      className={`card-elev relative flex h-full flex-col overflow-hidden rounded-2xl border transition-colors duration-700 ${
        resolved ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="border-b border-slate-100 px-5 py-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-300" />
          The wall · today
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          UK Creditworthiness
        </div>

        {/* the honest zero */}
        <div className="relative mt-6 mb-2">
          <div
            className={`select-none text-[7rem] font-thin leading-none transition-opacity duration-700 ${
              resolved ? "text-slate-300 opacity-50" : "text-slate-300"
            }`}
          >
            —
          </div>
        </div>
        <div
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold tracking-wide transition-all duration-700 ${
            resolved
              ? "border-emerald-300 bg-emerald-100 text-emerald-700 line-through decoration-emerald-500/50"
              : "border-slate-300 bg-white text-slate-500"
          }`}
        >
          NO FILE
        </div>
        {resolved && (
          <div className="rise-in mt-3 text-[11px] font-semibold tracking-wide text-emerald-700">
            now legible — see right →
          </div>
        )}

        <p className="mt-7 max-w-[15rem] text-[13px] leading-relaxed text-slate-500">
          No UK credit history. No bureau record — not here, not back home. To a UK
          lender today, this person is simply{" "}
          <span className="font-semibold text-slate-800">invisible</span>.
        </p>

        {/* the three UK bureaus, all blank */}
        <div className="mt-7 flex items-center gap-2 text-[10px] font-medium text-slate-400">
          {["Experian", "Equifax", "TransUnion"].map((b) => (
            <span
              key={b}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 line-through decoration-slate-300"
            >
              {b}
            </span>
          ))}
        </div>
        <div className="mt-2 text-[10px] font-medium uppercase tracking-wider text-slate-400">
          no match
        </div>
      </div>

      {/* the arrow toward the resolve */}
      <div className="border-t border-slate-100 px-5 py-3 text-center">
        <span
          className={`text-[11px] tracking-wide transition-colors duration-700 ${
            resolved ? "font-semibold text-emerald-700" : "text-slate-400"
          }`}
        >
          {resolved ? "made legible from raw data →" : "behaviour exists — but it has nowhere to land →"}
        </span>
      </div>
    </section>
  );
}
