"use client";

import { useState } from "react";
import { persona } from "@/lib/mockStatement";
import StatementPanel from "@/components/StatementPanel";
import WallPanel from "@/components/WallPanel";
import AssessmentPanel from "@/components/AssessmentPanel";

export default function Home() {
  const [useCache, setUseCache] = useState(false);
  const [resolved, setResolved] = useState(false);

  return (
    <main className="flex h-screen flex-col px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
      {/* header */}
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-emerald-400/15 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-widest text-emerald-300">
              MOVE 37
            </span>
            <h1 className="text-lg font-semibold tracking-tight text-white/90">
              Creditworthiness without a bureau
            </h1>
          </div>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-white/50">
            Nova Credit translates one country&apos;s bureau score into another&apos;s — ~20
            countries, weeks of wait. We skip the bureau entirely: read the raw foreign
            bank behaviour and assess it in <span className="text-white/70">UK terms on day one</span>.
          </p>
        </div>

        {/* demo-mode toggle (cache fallback) */}
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-[10px] uppercase tracking-wider text-white/35">source</span>
          <div className="flex rounded-lg border border-white/10 bg-white/[0.03] p-0.5 text-[11px] font-medium">
            <button
              onClick={() => setUseCache(false)}
              className={`rounded-md px-3 py-1.5 transition ${
                !useCache ? "bg-emerald-400/20 text-emerald-200" : "text-white/45 hover:text-white/70"
              }`}
            >
              Live AI
            </button>
            <button
              onClick={() => setUseCache(true)}
              className={`rounded-md px-3 py-1.5 transition ${
                useCache ? "bg-amber-400/20 text-amber-200" : "text-white/45 hover:text-white/70"
              }`}
            >
              Cached
            </button>
          </div>
        </div>
      </header>

      {/* three panels */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[1.15fr_0.8fr_1.15fr]">
        <StatementPanel persona={persona} />
        <WallPanel resolved={resolved} />
        <AssessmentPanel useCache={useCache} onResolved={() => setResolved(true)} />
      </div>

      <footer className="mt-3 text-center text-[10px] text-white/25">
        Evidence layer — makes a thin-file newcomer legible to a UK lender. Does not replace a regulated lender&apos;s decision.
      </footer>
    </main>
  );
}
