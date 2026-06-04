"use client";

import { useEffect, useState } from "react";
import type { Assessment, EvidencePack } from "@/lib/prompts";
import { useCountUp } from "@/lib/useCountUp";
import { weightStyle, bandColor, type Weight } from "@/lib/format";
import { cachedById } from "@/lib/cachedAssessment";

type Phase = "idle" | "assessing" | "resolved";
type Source = "live" | "cache";

const STEPS = [
  "Parsing 24 months of raw transactions…",
  "Verifying recurring obligations & on-time rent…",
  "Modelling income stability and credit behaviour…",
  "Translating behaviour into UK lending terms…",
];

const MIN_RESOLVE_MS = 2700; // the wait is deliberate, even when cache returns instantly

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export default function AssessmentPanel({
  useCache,
  personaId,
  onResolved,
}: {
  useCache: boolean;
  personaId: string;
  onResolved: () => void;
}) {
  const fallback = cachedById[personaId] ?? cachedById.aarav;
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [source, setSource] = useState<Source | null>(null);

  const [evPhase, setEvPhase] = useState<"idle" | "loading" | "done">("idle");
  const [evidence, setEvidence] = useState<EvidencePack | null>(null);

  // cycle the staged loader text while assessing
  useEffect(() => {
    if (phase !== "assessing") return;
    setStep(0);
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 720);
    return () => clearInterval(id);
  }, [phase]);

  const scaleMax = assessment?.scale_max || 999;
  const count = useCountUp(assessment?.score ?? 0, phase === "resolved");
  const markerPct = Math.max(0, Math.min(100, (count / scaleMax) * 100));

  async function runAssess() {
    setPhase("assessing");
    setAssessment(null);
    setEvidence(null);
    setEvPhase("idle");
    try {
      const [res] = await Promise.all([
        fetch("/api/assess", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ personaId, useCache }),
        }).then((r) => r.json()),
        sleep(MIN_RESOLVE_MS),
      ]);
      setAssessment(res.assessment as Assessment);
      setSource(res.source as Source);
      setPhase("resolved");
      onResolved();
    } catch {
      // last-resort client guard (e.g. fetch itself failed): serve the bundled
      // cache so the reveal always completes — the demo never stalls on "assessing".
      setAssessment(fallback.assessment);
      setSource("cache");
      setPhase("resolved");
      onResolved();
    }
  }

  async function runEvidence() {
    if (!assessment) return;
    setEvPhase("loading");
    try {
      const [res] = await Promise.all([
        fetch("/api/evidence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ personaId, assessment, useCache }),
        }).then((r) => r.json()),
        sleep(1400),
      ]);
      setEvidence(res.evidence as EvidencePack);
      setEvPhase("done");
    } catch {
      setEvidence(fallback.evidence);
      setEvPhase("done");
    }
  }

  return (
    <section className="card-elev flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 pulse-soft" />
          The resolve · day one
        </div>
        {source && phase === "resolved" && (
          <span
            className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
              source === "live"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-700"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${source === "live" ? "bg-emerald-500" : "bg-amber-500"}`} />
            {source === "live" ? "live AI" : "from cache"}
          </span>
        )}
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 py-5">
        {phase === "idle" && <IdleView onAssess={runAssess} />}
        {phase === "assessing" && <AssessingView step={step} />}
        {phase === "resolved" && assessment && (
          <ResolvedView
            assessment={assessment}
            count={count}
            scaleMax={scaleMax}
            markerPct={markerPct}
            evPhase={evPhase}
            evidence={evidence}
            onEvidence={runEvidence}
          />
        )}
      </div>
    </section>
  );
}

// ── idle ──────────────────────────────────────────────────────────────────
function IdleView({ onAssess }: { onAssess: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
        UK-equivalent assessment
      </div>
      <p className="mt-3 max-w-[17rem] text-[13px] leading-relaxed text-slate-500">
        One AI read of the raw statement on the left. No bureau is contacted —
        here or abroad.
      </p>
      <button
        onClick={onAssess}
        className="mt-8 cursor-pointer rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition-colors duration-200 hover:bg-emerald-700"
      >
        Assess from raw behaviour →
      </button>
      <div className="mt-4 text-[11px] text-slate-400">reads the history, not the box</div>
    </div>
  );
}

// ── assessing ───────────────────────────────────────────────────────────────
function AssessingView({ step }: { step: number }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full border-2 border-slate-200" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-emerald-600" />
      </div>
      <div className="mt-7 h-5 text-[13px] font-medium text-slate-600">{STEPS[step]}</div>
      <div className="mt-4 flex gap-1.5">
        {STEPS.map((_, i) => (
          <span
            key={i}
            className={`h-1 w-8 rounded-full transition-colors duration-300 ${
              i <= step ? "bg-emerald-500" : "bg-slate-200"
            }`}
          />
        ))}
      </div>
      <div className="mt-6 text-[11px] text-slate-400">reading behaviour, not a bureau file</div>
    </div>
  );
}

// ── resolved ─────────────────────────────────────────────────────────────────
function ResolvedView({
  assessment,
  count,
  scaleMax,
  markerPct,
  evPhase,
  evidence,
  onEvidence,
}: {
  assessment: Assessment;
  count: number;
  scaleMax: number;
  markerPct: number;
  evPhase: "idle" | "loading" | "done";
  evidence: EvidencePack | null;
  onEvidence: () => void;
}) {
  const accent = bandColor(assessment.band);

  return (
    <div className="space-y-4">
      {/* score */}
      <div className="rise-in text-center">
        <div className="flex items-end justify-center gap-2">
          <span
            className="font-mono text-6xl font-bold tabular-nums tracking-tight"
            style={{ color: accent }}
          >
            {count}
          </span>
          <span className="mb-2 font-mono text-lg text-slate-400">/ {scaleMax}</span>
        </div>
        <div
          className="mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ring-1"
          style={{ color: accent, backgroundColor: `${accent}14`, borderColor: `${accent}55` }}
        >
          {assessment.score_band}
        </div>

        {/* gradient gauge with sliding marker */}
        <div className="relative mx-auto mt-5 h-2.5 w-full max-w-sm rounded-full bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-500">
          <div
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-white shadow-md"
            style={{ left: `${markerPct}%`, borderColor: accent }}
          />
        </div>
        <div className="mx-auto mt-1.5 flex w-full max-w-sm justify-between text-[9px] font-medium uppercase tracking-wide text-slate-400">
          <span>Very poor</span>
          <span>Excellent</span>
        </div>
      </div>

      {/* headline — lands as the count-up settles (~1.9s) */}
      <p className="rise-in text-center text-[14px] leading-relaxed text-slate-700" style={{ animationDelay: "1.95s" }}>
        {assessment.headline}
      </p>

      {/* the kicker line — the closer, after the number has stopped moving */}
      <div
        className="rise-in rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-[13px] leading-relaxed text-emerald-900"
        style={{ animationDelay: "2.3s" }}
      >
        No credit bureau was contacted — not at home, not here.
        <br />
        <span className="font-semibold text-emerald-700">That number came from a bank statement.</span>
      </div>

      {/* key factors */}
      <div className="rise-in" style={{ animationDelay: "2.6s" }}>
        <SectionLabel>What the behaviour shows</SectionLabel>
        <div className="mt-2 space-y-2">
          {assessment.key_factors.map((f, i) => {
            const w = weightStyle(f.weight as Weight);
            return (
              <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-900">
                    <span className={`h-1.5 w-1.5 rounded-full ${w.dot}`} />
                    {f.factor}
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${w.chip}`}>
                    {w.label}
                  </span>
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500">{f.evidence}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* risk notes — honesty */}
      <div className="rise-in" style={{ animationDelay: "2.8s" }}>
        <SectionLabel>Honest risk notes</SectionLabel>
        <ul className="mt-2 space-y-1.5">
          {assessment.risk_notes.map((r, i) => (
            <li key={i} className="flex gap-2 text-[12px] leading-relaxed text-slate-600">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-amber-500" />
              {r}
            </li>
          ))}
        </ul>
      </div>

      {/* data basis */}
      <div
        className="rise-in rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
        style={{ animationDelay: "3.0s" }}
      >
        <SectionLabel>Data basis</SectionLabel>
        <p className="mt-1.5 text-[12px] leading-relaxed text-slate-600">{assessment.data_basis}</p>
      </div>

      {/* evidence pack */}
      <div className="rise-in pt-1" style={{ animationDelay: "3.2s" }}>
        {evPhase !== "done" && (
          <button
            onClick={onEvidence}
            disabled={evPhase === "loading"}
            className="w-full cursor-pointer rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:bg-emerald-100 disabled:cursor-default disabled:opacity-60"
          >
            {evPhase === "loading" ? "Drafting the lender evidence pack…" : "Generate lender evidence pack →"}
          </button>
        )}
        {evPhase === "done" && evidence && <EvidenceDoc pack={evidence} />}
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">{children}</div>
  );
}

// ── evidence document ─────────────────────────────────────────────────────────
function EvidenceDoc({ pack }: { pack: EvidencePack }) {
  return (
    <div className="rise-in overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
          Lender evidence pack
        </span>
        <button
          onClick={() => window.print()}
          className="cursor-pointer text-[10px] font-medium text-slate-400 transition-colors duration-200 hover:text-slate-700"
        >
          ↧ print / hand over
        </button>
      </div>
      <div className="space-y-3.5 px-4 py-4">
        <div>
          <div className="text-[15px] font-semibold text-slate-900">{pack.applicant}</div>
          <div className="text-[11px] text-slate-500">{pack.prepared_for}</div>
        </div>
        <p className="border-l-2 border-emerald-400 pl-3 text-[12.5px] leading-relaxed text-slate-700">
          {pack.summary}
        </p>
        {pack.sections.map((s, i) => (
          <div key={i}>
            <div className="text-[12px] font-semibold text-slate-800">{s.heading}</div>
            <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{s.body}</p>
          </div>
        ))}
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
            Why assessable today
          </div>
          <p className="mt-1 text-[12px] leading-relaxed text-emerald-900">{pack.why_assessable_today}</p>
        </div>
        <div className="space-y-1.5 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500">
          <p>{pack.data_basis}</p>
          <p className="italic">{pack.disclaimer}</p>
        </div>
      </div>
    </div>
  );
}
