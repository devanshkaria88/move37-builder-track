"use client";

import { useEffect, useState } from "react";
import type { Assessment, EvidencePack } from "@/lib/prompts";
import { useCountUp } from "@/lib/useCountUp";
import { weightStyle, bandColor, type Weight } from "@/lib/format";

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
  onResolved,
}: {
  useCache: boolean;
  onResolved: () => void;
}) {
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
          body: JSON.stringify({ useCache }),
        }).then((r) => r.json()),
        sleep(MIN_RESOLVE_MS),
      ]);
      setAssessment(res.assessment as Assessment);
      setSource(res.source as Source);
      setPhase("resolved");
      onResolved();
    } catch {
      // routes already fall back to cache server-side; this is a last-resort guard
      setPhase("idle");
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
          body: JSON.stringify({ assessment, useCache }),
        }).then((r) => r.json()),
        sleep(1400),
      ]);
      setEvidence(res.evidence as EvidencePack);
      setEvPhase("done");
    } catch {
      setEvPhase("idle");
    }
  }

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-300/70">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-glow" />
          The resolve · day one
        </div>
        {source && phase === "resolved" && (
          <span className="flex items-center gap-1.5 text-[10px] text-white/35">
            <span className={`h-1.5 w-1.5 rounded-full ${source === "live" ? "bg-emerald-400" : "bg-amber-400"}`} />
            {source === "live" ? "live AI" : "cached"}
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
      <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/40">
        UK-equivalent assessment
      </div>
      <p className="mt-3 max-w-[17rem] text-[13px] leading-relaxed text-white/50">
        One AI read of the raw statement on the left. No bureau is contacted —
        here or abroad.
      </p>
      <button
        onClick={onAssess}
        className="group mt-8 rounded-xl bg-emerald-400 px-7 py-3.5 text-sm font-semibold text-emerald-950 shadow-[0_0_40px_-8px_rgba(52,211,153,0.6)] transition hover:bg-emerald-300 hover:shadow-[0_0_56px_-6px_rgba(52,211,153,0.75)] active:scale-[0.98]"
      >
        Assess from raw behaviour →
      </button>
      <div className="mt-4 text-[11px] text-white/35">reads the history, not the box</div>
    </div>
  );
}

// ── assessing ───────────────────────────────────────────────────────────────
function AssessingView({ step }: { step: number }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-emerald-400" />
      </div>
      <div className="mt-7 h-5 text-[13px] text-white/70">{STEPS[step]}</div>
      <div className="mt-4 flex gap-1.5">
        {STEPS.map((_, i) => (
          <span
            key={i}
            className={`h-1 w-8 rounded-full transition-colors duration-300 ${
              i <= step ? "bg-emerald-400/80" : "bg-white/10"
            }`}
          />
        ))}
      </div>
      <div className="mt-6 text-[11px] text-white/30">reading behaviour, not a bureau file</div>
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
    <div className="space-y-5">
      {/* score */}
      <div className="rise-in text-center">
        <div className="flex items-end justify-center gap-2">
          <span className="font-mono text-6xl font-semibold tabular-nums tracking-tight" style={{ color: accent }}>
            {count}
          </span>
          <span className="mb-2 font-mono text-lg text-white/35">/ {scaleMax}</span>
        </div>
        <div
          className="mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ring-1"
          style={{ color: accent, backgroundColor: `${accent}1a`, boxShadow: "none", borderColor: `${accent}55` }}
        >
          {assessment.score_band}
        </div>

        {/* gradient gauge with sliding marker */}
        <div className="relative mx-auto mt-5 h-2 w-full max-w-sm rounded-full bg-gradient-to-r from-rose-500/70 via-amber-400/70 to-emerald-400/80">
          <div
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow-lg"
            style={{ left: `${markerPct}%` }}
          />
        </div>
        <div className="mx-auto mt-1.5 flex w-full max-w-sm justify-between text-[9px] uppercase tracking-wide text-white/30">
          <span>Very poor</span>
          <span>Excellent</span>
        </div>
      </div>

      {/* the kicker line — the moment */}
      <div
        className="rise-in rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] px-4 py-3 text-center text-[13px] leading-relaxed text-emerald-100/90"
        style={{ animationDelay: "1.6s" }}
      >
        No credit bureau was contacted — not at home, not here.
        <br />
        <span className="font-semibold text-emerald-200">That number came from a bank statement.</span>
      </div>

      {/* headline */}
      <p className="rise-in text-[14px] leading-relaxed text-white/80" style={{ animationDelay: "1.85s" }}>
        {assessment.headline}
      </p>

      {/* key factors */}
      <div className="rise-in" style={{ animationDelay: "2.05s" }}>
        <SectionLabel>What the behaviour shows</SectionLabel>
        <div className="mt-2 space-y-2">
          {assessment.key_factors.map((f, i) => {
            const w = weightStyle(f.weight as Weight);
            return (
              <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13px] font-medium text-white/90">
                    <span className={`h-1.5 w-1.5 rounded-full ${w.dot}`} />
                    {f.factor}
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ${w.chip}`}>
                    {w.label}
                  </span>
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-white/55">{f.evidence}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* risk notes — honesty */}
      <div className="rise-in" style={{ animationDelay: "2.25s" }}>
        <SectionLabel>Honest risk notes</SectionLabel>
        <ul className="mt-2 space-y-1.5">
          {assessment.risk_notes.map((r, i) => (
            <li key={i} className="flex gap-2 text-[12px] leading-relaxed text-white/55">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-amber-400/70" />
              {r}
            </li>
          ))}
        </ul>
      </div>

      {/* data basis */}
      <div
        className="rise-in rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
        style={{ animationDelay: "2.45s" }}
      >
        <SectionLabel>Data basis</SectionLabel>
        <p className="mt-1.5 text-[12px] leading-relaxed text-white/60">{assessment.data_basis}</p>
      </div>

      {/* evidence pack */}
      <div className="rise-in pt-1" style={{ animationDelay: "2.6s" }}>
        {evPhase !== "done" && (
          <button
            onClick={onEvidence}
            disabled={evPhase === "loading"}
            className="w-full rounded-xl border border-emerald-400/30 bg-emerald-400/[0.08] px-4 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/[0.14] disabled:opacity-60"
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
    <div className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/35">{children}</div>
  );
}

// ── evidence document ─────────────────────────────────────────────────────────
function EvidenceDoc({ pack }: { pack: EvidencePack }) {
  return (
    <div className="rise-in overflow-hidden rounded-xl border border-white/15 bg-[#0d1014] shadow-xl">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-emerald-300/70">
          Lender evidence pack
        </span>
        <button
          onClick={() => window.print()}
          className="text-[10px] text-white/40 transition hover:text-white/70"
        >
          ↧ print / hand over
        </button>
      </div>
      <div className="space-y-3.5 px-4 py-4">
        <div>
          <div className="text-[15px] font-semibold text-white/90">{pack.applicant}</div>
          <div className="text-[11px] text-white/45">{pack.prepared_for}</div>
        </div>
        <p className="border-l-2 border-emerald-400/40 pl-3 text-[12.5px] leading-relaxed text-white/75">
          {pack.summary}
        </p>
        {pack.sections.map((s, i) => (
          <div key={i}>
            <div className="text-[12px] font-semibold text-white/85">{s.heading}</div>
            <p className="mt-1 text-[12px] leading-relaxed text-white/60">{s.body}</p>
          </div>
        ))}
        <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/[0.05] px-3 py-2.5">
          <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-emerald-300/70">
            Why assessable today
          </div>
          <p className="mt-1 text-[12px] leading-relaxed text-emerald-50/85">{pack.why_assessable_today}</p>
        </div>
        <div className="space-y-1.5 border-t border-white/10 pt-3 text-[11px] leading-relaxed text-white/45">
          <p>{pack.data_basis}</p>
          <p className="italic">{pack.disclaimer}</p>
        </div>
      </div>
    </div>
  );
}
