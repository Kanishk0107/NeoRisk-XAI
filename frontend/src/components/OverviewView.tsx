"use client";

import React, { useState } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  History,
  Info,
  ShieldAlert,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { COHORT_SUMMARY, TEST_METRICS_SUMMARY } from "@/data/reportData";
import { PageId, SessionHistoryEntry } from "@/lib/storage";

interface OverviewViewProps {
  displayName: string;
  history: SessionHistoryEntry[];
  onNavigate: (page: PageId) => void;
  onSelectHistoryEntry: (entry: SessionHistoryEntry) => void;
}

export default function OverviewView({
  displayName,
  history,
  onNavigate,
  onSelectHistoryEntry,
}: OverviewViewProps) {
  const [showMetricInfo, setShowMetricInfo] = useState(false);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Greeting Header (Section 5.1) */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cyan-400/35 bg-white/95 p-1 shadow-md sm:h-12 sm:w-12">
            <img
              src="/logo.png"
              alt="NeoRisk-XAI"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-[#F5F8FF] sm:text-2xl">
              {displayName ? `Hello, ${displayName}` : "Welcome"}
            </h2>
            <p className="text-xs font-medium text-[#B7C7E2] sm:text-sm">
              Explore the neonatal research workspace.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("predict")}
          className="cta-gradient tap-press hidden min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-bold text-white sm:inline-flex"
        >
          <Zap className="h-4 w-4" />
          New Prediction
        </button>
      </div>

      {/* Hero Metric Card (Section 5.2 — Verified Average Precision, NO invented sparkline) */}
      <div className="glass-card-strong relative rounded-[26px] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#36D9F5]">
                Held-Out Test Partition (n = 1,947)
              </span>
              <span className="text-[11px] font-medium text-[#8095B8]">
                {TEST_METRICS_SUMMARY.model}
              </span>
            </div>

            <div className="mt-2.5 text-xs font-semibold text-[#B7C7E2] sm:text-sm">
              Average Precision (PR-AUC)
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <span className="text-3xl font-black text-[#F5F8FF] tabular-nums sm:text-4xl">
                {TEST_METRICS_SUMMARY.prAuc.toFixed(4)}
              </span>
              <span className="text-xs font-semibold text-[#36D9F5]">
                95% Bootstrap CI: {TEST_METRICS_SUMMARY.prAucCi}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#8095B8]">
              Retained PR-AUC outside [0.23, 0.53] abstention band:{" "}
              <strong className="text-[#F5F8FF]">
                {TEST_METRICS_SUMMARY.abstention.retainedPrAuc.toFixed(4)}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowMetricInfo(true)}
            aria-label="Define Average Precision metric"
            className="tap-press flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/70 text-[#B7C7E2] hover:border-cyan-400/50 hover:text-white"
          >
            <Info className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Two Compact Research Metric Cards (Section 5.3 — Cohort & AUROC) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <div className="glass-card rounded-[22px] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/20 text-[#36D9F5]">
              <Users className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-[#B7C7E2]">
              Cohort Records (2023 US NCHS)
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-black text-[#F5F8FF] tabular-nums sm:text-3xl">
            {COHORT_SUMMARY.cleanCohort.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#8095B8]">
            {COHORT_SUMMARY.neonatalCount.toLocaleString()} neonatal (&lt; 28d,{" "}
            {COHORT_SUMMARY.neonatalSharePct}%) ·{" "}
            {COHORT_SUMMARY.postneonatalCount.toLocaleString()} postneonatal
          </div>
        </div>

        <div className="glass-card rounded-[22px] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/20 text-[#9A78FF]">
              <Activity className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-[#B7C7E2]">
              Held-Out Test AUROC &amp; Brier
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-black text-[#F5F8FF] tabular-nums sm:text-3xl">
            {TEST_METRICS_SUMMARY.aucRoc.toFixed(4)}
          </div>
          <div className="mt-1 text-xs text-[#8095B8]">
            95% CI: {TEST_METRICS_SUMMARY.aucRocCi} · Brier:{" "}
            {TEST_METRICS_SUMMARY.brierScore}
          </div>
        </div>
      </div>

      {/* Quick Actions (Section 5.4) */}
      <div>
        <h3 className="mb-2.5 px-1 text-xs font-bold tracking-wide text-[#8095B8] uppercase">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onNavigate("predict")}
            className="glass-card-strong tap-press group flex min-h-[84px] items-center justify-between rounded-[22px] p-4 text-left transition hover:border-cyan-400/50"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-500/20 text-[#36D9F5]">
                <Zap className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#F5F8FF]">
                  New Prediction
                </div>
                <div className="text-xs text-[#B7C7E2]">
                  Enter birth characteristics for a research estimate
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#36D9F5]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("analytics")}
            className="glass-card tap-press group flex min-h-[84px] items-center justify-between rounded-[22px] p-4 text-left transition hover:border-cyan-400/50"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/15 text-[#36D9F5]">
                <BarChart3 className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#F5F8FF]">
                  View Analytics
                </div>
                <div className="text-xs text-[#B7C7E2]">
                  Inspect model comparison, calibration &amp; SHAP
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#8095B8] group-hover:text-[#36D9F5]" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate("explainability")}
            className="glass-card tap-press flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-3 text-xs font-semibold text-[#B7C7E2] hover:text-white"
          >
            <Sparkles className="h-4 w-4 text-[#36D9F5]" />
            Global SHAP
          </button>
          <button
            type="button"
            onClick={() => onNavigate("methodology")}
            className="glass-card tap-press flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-3 text-xs font-semibold text-[#B7C7E2] hover:text-white"
          >
            <BookOpen className="h-4 w-4 text-[#9A78FF]" />
            Methodology
          </button>
        </div>
      </div>

      {/* Session-Only Recent Activity (Section 5.5) */}
      <div className="glass-card rounded-[22px] p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#F5F8FF]">
            <History className="h-4 w-4 text-[#36D9F5]" />
            Recent Activity (Session Only)
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate("history")}
              className="text-xs font-semibold text-[#36D9F5] hover:underline"
            >
              View all ({history.length})
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="mt-2.5 text-xs text-[#8095B8]">
            Your recent estimates will appear here during this session.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {history.slice(0, 3).map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectHistoryEntry(item)}
                className="flex min-h-[46px] w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 px-3.5 py-2 text-left text-xs transition hover:border-cyan-400/40"
              >
                <div>
                  <span className="font-semibold text-[#F5F8FF]">
                    Session Estimate #{history.length - idx}
                  </span>
                  <span className="ml-2 text-[#8095B8]">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <span className="font-mono font-bold text-[#36D9F5]">
                  {item.riskPercentage.toFixed(1)}%
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Research Notice */}
      <div className="glass-card flex items-start gap-2.5 rounded-2xl border-amber-400/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-[#F5F8FF]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F4C66D]" />
        <div>
          <strong>Research Prototype Notice:</strong> Experimental retrospective study
          on US NCHS 2023 linked records. Not clinically validated; does not establish
          generalisability to India or other populations.
        </div>
      </div>

      {/* Metric Definition Sheet/Dialog (Section 5.2) */}
      {showMetricInfo && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setShowMetricInfo(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="glass-card-strong bottom-tab-safe w-full max-w-md rounded-t-[28px] p-6 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#F5F8FF]">
                About Average Precision (PR-AUC)
              </h3>
              <button
                type="button"
                aria-label="Close metric explanation"
                onClick={() => setShowMetricInfo(false)}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-slate-700 text-[#B7C7E2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#B7C7E2]">
              Average Precision (area under the Precision–Recall curve) summarizes the
              trade-off between precision and sensitivity/recall across all probability
              thresholds on the untouched test partition (n = 1,947). Unlike raw
              accuracy, it remains informative under outcome imbalance.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#8095B8]">
              Cohort baseline prevalence in the clean US NCHS 2023 linked death cohort
              is 64.87% neonatal (&lt; 28 days) vs. 35.13% postneonatal (28–364 days).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
