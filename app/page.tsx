"use client";

import { useState } from "react";
import { personas, getPersona } from "@/lib/mockStatement";
import StatementPanel from "@/components/StatementPanel";
import WallPanel from "@/components/WallPanel";
import AssessmentPanel from "@/components/AssessmentPanel";

export default function Home() {
  // Default to the cached real responses: instant, network-proof, and the resolve
  // animation lands immediately. The brief's sanctioned safe default — flip to
  // "Live AI" to call Claude live (~30-50s) when the room's connection is solid.
  const [useCache, setUseCache] = useState(true);
  const [selectedId, setSelectedId] = useState(personas[0].id);
  const [resolved, setResolved] = useState(false);

  const persona = getPersona(selectedId);

  function select(id: string) {
    if (id === selectedId) return;
    setSelectedId(id);
    setResolved(false); // reset the wall; AssessmentPanel remounts via key
  }

  return (
    <main className="flex h-screen flex-col px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
      {/* header */}
      <header className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="rounded-md bg-[#1E3A8A] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-widest text-white">
              MOVE 37
            </span>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">
              Creditworthiness without a bureau
            </h1>
          </div>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-slate-600">
            Nova Credit translates one country&apos;s bureau score into another&apos;s — so it
            needs a mature bureau on <span className="font-medium text-slate-800">both ends</span> (~20
            countries). We skip the bureau entirely: read the raw foreign bank behaviour and
            assess it in <span className="font-medium text-emerald-700">UK terms on day one</span>.
          </p>
        </div>

        {/* demo-mode toggle (cache fallback) */}
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">source</span>
          <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-medium shadow-sm">
            <button
              onClick={() => setUseCache(false)}
              className={`cursor-pointer rounded-md px-3 py-1.5 transition-colors duration-200 ${
                !useCache ? "bg-emerald-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Live AI
            </button>
            <button
              onClick={() => setUseCache(true)}
              className={`cursor-pointer rounded-md px-3 py-1.5 transition-colors duration-200 ${
                useCache ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Cached
            </button>
          </div>
        </div>
      </header>

      {/* persona selector */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
          Applicant
        </span>
        {personas.map((p) => {
          const active = p.id === selectedId;
          return (
            <button
              key={p.id}
              onClick={() => select(p.id)}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-left transition-colors duration-200 ${
                active
                  ? "border-emerald-400 bg-emerald-50 ring-1 ring-emerald-300"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`text-[13px] font-semibold ${active ? "text-slate-900" : "text-slate-700"}`}>
                  {p.name}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] font-medium text-slate-500">
                  {p.homeCountry} · {p.currency}
                </span>
              </div>
              <div className="text-[10.5px] leading-tight text-slate-400">{p.tagline}</div>
            </button>
          );
        })}
      </div>

      {/* three panels */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[1.15fr_0.8fr_1.15fr]">
        <StatementPanel persona={persona} />
        <WallPanel resolved={resolved} />
        <AssessmentPanel key={selectedId} personaId={selectedId} useCache={useCache} onResolved={() => setResolved(true)} />
      </div>

      <footer className="mt-3 text-center text-[10px] text-slate-400">
        Evidence layer — makes a thin-file newcomer legible to a UK lender. Does not replace a regulated lender&apos;s decision.
      </footer>
    </main>
  );
}
