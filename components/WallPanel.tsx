export default function WallPanel({ resolved }: { resolved: boolean }) {
  return (
    <section className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm">
      <div className="border-b border-white/10 px-5 py-3">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white/40">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-white/30" />
          The wall · today
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/40">
          UK Creditworthiness
        </div>

        {/* the honest zero */}
        <div className="relative mt-6 mb-2">
          <div className="select-none text-[7rem] font-extralight leading-none text-white/15">
            —
          </div>
        </div>
        <div className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-sm font-medium tracking-wide text-white/55">
          NO FILE
        </div>

        <p className="mt-7 max-w-[15rem] text-[13px] leading-relaxed text-white/45">
          No UK credit history. No bureau record — not here, not back home. To a UK
          lender today, this person is simply{" "}
          <span className="text-white/70">invisible</span>.
        </p>

        {/* the three UK bureaus, all blank */}
        <div className="mt-7 flex items-center gap-2 text-[10px] text-white/30">
          {["Experian", "Equifax", "TransUnion"].map((b) => (
            <span
              key={b}
              className="rounded-md border border-white/10 px-2 py-1 line-through decoration-white/20"
            >
              {b}
            </span>
          ))}
        </div>
        <div className="mt-2 text-[10px] uppercase tracking-wider text-white/25">
          no match
        </div>
      </div>

      {/* the arrow toward the resolve */}
      <div className="border-t border-white/10 px-5 py-3 text-center">
        <span
          className={`text-[11px] tracking-wide transition-colors duration-700 ${
            resolved ? "text-emerald-300/70" : "text-white/30"
          }`}
        >
          {resolved ? "made legible from raw data →" : "behaviour exists — but it has nowhere to land →"}
        </span>
      </div>
    </section>
  );
}
