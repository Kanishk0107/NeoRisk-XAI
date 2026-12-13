"use client";

import React, { useState } from "react";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { FigureGrid } from "@/components/FigureCard";
import {
  COHORT_SUMMARY,
  FIGURES_GALLERY,
  GLOBAL_SHAP_TABLE,
  MODEL_BENCHMARK_TABLE,
  SUBGROUP_FAIRNESS_TABLE,
  TEST_METRICS_SUMMARY,
} from "@/data/reportData";

type PerfSegment = "all" | "models" | "subgroups" | "figures";

export function PerformanceView() {
  const [segment, setSegment] = useState<PerfSegment>("all");

  const perfFigures = FIGURES_GALLERY.filter(
    (f) => f.category === "Evaluation" || f.category === "Calibration"
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Real Cohort Controls — NO decorative date filters for fixed retrospective cohort (Section 8.1) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="glass-card grid grid-cols-4 gap-1 rounded-full p-1 text-center text-[11px] font-bold sm:inline-grid sm:w-auto sm:px-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "models", label: "Models" },
              { id: "subgroups", label: "Subgroups" },
              { id: "figures", label: "Figures" },
            ] as { id: PerfSegment; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSegment(tab.id)}
              className={`tap-press min-h-[38px] rounded-full px-3 transition ${
                segment === tab.id
                  ? "bg-gradient-to-r from-[#168BFF] to-[#36D9F5] text-white shadow-sm"
                  : "text-[#8095B8] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-[11px] font-medium text-[#B7C7E2]">
          Cohort: US NCHS 2023 Retrospective · Test n = 1,947
        </span>
      </div>

      {/* Verified Analytics Insight Card (Section 8.4) */}
      <div className="glass-card-strong rounded-[22px] p-4 sm:p-5">
        <div className="text-xs font-bold tracking-wide text-[#36D9F5] uppercase">
          Verified Evaluation Summary
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[#F5F8FF]">
          Average Precision on the held-out test partition:{" "}
          <strong className="font-mono text-[#36D9F5]">
            {TEST_METRICS_SUMMARY.prAuc.toFixed(4)}
          </strong>{" "}
          (95% CI: {TEST_METRICS_SUMMARY.prAucCi}). Positive neonatal-event prevalence
          in clean cohort:{" "}
          <strong className="font-mono text-[#F5F8FF]">
            {COHORT_SUMMARY.neonatalSharePct}%
          </strong>{" "}
          ({COHORT_SUMMARY.neonatalCount.toLocaleString()} /{" "}
          {COHORT_SUMMARY.cleanCohort.toLocaleString()}).
        </p>
      </div>

      {/* Headline Rare-Outcome Metrics (No Accuracy Headline) */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        <div className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="text-[11px] font-semibold text-[#8095B8] uppercase">
            Test PR-AUC (AP)
          </div>
          <div className="mt-1.5 text-2xl font-black text-[#36D9F5] tabular-nums sm:text-3xl">
            {TEST_METRICS_SUMMARY.prAuc.toFixed(4)}
          </div>
          <div className="mt-1 text-[11px] text-[#B7C7E2]">
            95% CI: {TEST_METRICS_SUMMARY.prAucCi}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="text-[11px] font-semibold text-[#8095B8] uppercase">
            Test AUROC
          </div>
          <div className="mt-1.5 text-2xl font-black text-[#F5F8FF] tabular-nums sm:text-3xl">
            {TEST_METRICS_SUMMARY.aucRoc.toFixed(4)}
          </div>
          <div className="mt-1 text-[11px] text-[#B7C7E2]">
            95% CI: {TEST_METRICS_SUMMARY.aucRocCi}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="text-[11px] font-semibold text-[#8095B8] uppercase">
            Sensitivity / Precision
          </div>
          <div className="mt-1.5 text-2xl font-black text-[#F5F8FF] tabular-nums sm:text-3xl">
            {TEST_METRICS_SUMMARY.neonatalRecall} /{" "}
            {TEST_METRICS_SUMMARY.neonatalPrecision}
          </div>
          <div className="mt-1 text-[11px] text-[#B7C7E2]">
            F1 {TEST_METRICS_SUMMARY.neonatalF1} @0.38 threshold
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="text-[11px] font-semibold text-[#8095B8] uppercase">
            Brier / Log-Loss
          </div>
          <div className="mt-1.5 text-2xl font-black text-[#F5F8FF] tabular-nums sm:text-3xl">
            {TEST_METRICS_SUMMARY.brierScore}
          </div>
          <div className="mt-1 text-[11px] text-[#B7C7E2]">
            LogLoss {TEST_METRICS_SUMMARY.logLoss} · Retained PR{" "}
            {TEST_METRICS_SUMMARY.abstention.retainedPrAuc.toFixed(4)}
          </div>
        </div>
      </div>

      {/* Model Comparison */}
      {(segment === "all" || segment === "models") && (
        <div className="glass-card rounded-[24px] p-4 sm:p-6">
          <h2 className="text-base font-bold text-[#F5F8FF] sm:text-lg">
            Completed Experiment Benchmark (Validation, n = 1,947)
          </h2>
          <p className="mt-1 text-xs text-[#8095B8]">
            Trained on the 15,574-row preprocessed split with class balancing.
          </p>

          <div className="mt-4 space-y-2.5 sm:hidden">
            {MODEL_BENCHMARK_TABLE.map((row) => (
              <div
                key={row.model}
                className={`rounded-2xl border p-3.5 ${
                  row.isChampion
                    ? "border-cyan-400/45 bg-cyan-500/10"
                    : "border-slate-800 bg-slate-950/60"
                }`}
              >
                <div className="text-xs font-bold text-[#F5F8FF]">{row.model}</div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <div className="text-[#8095B8]">Val AUROC</div>
                    <div className="font-mono font-bold text-[#B7C7E2]">
                      {row.valAuc.toFixed(4)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#8095B8]">Val AP</div>
                    <div className="font-mono font-bold text-[#36D9F5]">
                      {row.valPrAuc.toFixed(4)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#8095B8]">Brier</div>
                    <div className="font-mono font-bold text-[#F5F8FF]">
                      {row.valBrier.toFixed(4)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 hidden overflow-x-auto sm:block">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-[11px] font-semibold text-[#8095B8] uppercase">
                  <th className="px-3 py-2.5">Model Candidate</th>
                  <th className="px-3 py-2.5">Train AUROC</th>
                  <th className="px-3 py-2.5">Val AUROC</th>
                  <th className="px-3 py-2.5">Val AP (PR-AUC)</th>
                  <th className="px-3 py-2.5">Val Brier</th>
                  <th className="px-3 py-2.5">Val Log-Loss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {MODEL_BENCHMARK_TABLE.map((row) => (
                  <tr
                    key={row.model}
                    className={
                      row.isChampion
                        ? "bg-cyan-500/10 font-semibold text-[#F5F8FF]"
                        : "text-[#B7C7E2]"
                    }
                  >
                    <td className="px-3 py-2.5">{row.model}</td>
                    <td className="px-3 py-2.5 font-mono">{row.trainAuc.toFixed(4)}</td>
                    <td className="px-3 py-2.5 font-mono">{row.valAuc.toFixed(4)}</td>
                    <td className="px-3 py-2.5 font-mono text-[#36D9F5]">
                      {row.valPrAuc.toFixed(4)}
                    </td>
                    <td className="px-3 py-2.5 font-mono">{row.valBrier.toFixed(4)}</td>
                    <td className="px-3 py-2.5 font-mono">{row.valLogLoss.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subgroup Audit */}
      {(segment === "all" || segment === "subgroups") && (
        <div className="glass-card rounded-[24px] p-4 sm:p-6">
          <h2 className="text-base font-bold text-[#F5F8FF] sm:text-lg">
            Subgroup Performance Audit (Test Set, n = 1,947)
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:hidden">
            {SUBGROUP_FAIRNESS_TABLE.map((row) => (
              <div
                key={`${row.feature}-${row.subgroup}`}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5"
              >
                <div>
                  <div className="text-[10px] font-semibold text-[#8095B8] uppercase">
                    {row.feature}
                  </div>
                  <div className="text-xs font-bold text-[#F5F8FF]">
                    {row.subgroup}
                  </div>
                  <div className="text-[11px] text-[#8095B8]">
                    {row.events}/{row.samples} neonatal
                  </div>
                </div>
                <div className="text-right font-mono text-xs">
                  <div className="text-[#B7C7E2]">AUROC {row.aucRoc.toFixed(4)}</div>
                  <div className="text-[#36D9F5]">AP {row.prAuc.toFixed(4)}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 hidden overflow-x-auto sm:block">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-[11px] font-semibold text-[#8095B8] uppercase">
                  <th className="px-3 py-2.5">Attribute</th>
                  <th className="px-3 py-2.5">Subgroup</th>
                  <th className="px-3 py-2.5">Samples</th>
                  <th className="px-3 py-2.5">Neonatal Events</th>
                  <th className="px-3 py-2.5">AUROC</th>
                  <th className="px-3 py-2.5">AP (PR-AUC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-[#B7C7E2]">
                {SUBGROUP_FAIRNESS_TABLE.map((row) => (
                  <tr key={`${row.feature}-${row.subgroup}`}>
                    <td className="px-3 py-2.5 text-[#8095B8]">{row.feature}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#F5F8FF]">
                      {row.subgroup}
                    </td>
                    <td className="px-3 py-2.5 font-mono">{row.samples}</td>
                    <td className="px-3 py-2.5 font-mono">{row.events}</td>
                    <td className="px-3 py-2.5 font-mono">{row.aucRoc.toFixed(4)}</td>
                    <td className="px-3 py-2.5 font-mono text-[#36D9F5]">
                      {row.prAuc.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(segment === "all" || segment === "figures") && (
        <FigureGrid figures={perfFigures} />
      )}
    </div>
  );
}

export function ExplainabilityView() {
  const shapFigures = FIGURES_GALLERY.filter(
    (f) => f.category === "Explainability (XAI)"
  );

  return (
    <div className="space-y-6">
      <div className="glass-card flex items-start gap-3 rounded-2xl border-amber-400/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-[#F5F8FF]">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F4C66D]" />
        <div>
          <strong>Causal Disclaimer:</strong> SHAP values quantify how each delivery
          predictor contributed to the CatBoost model&apos;s log-odds output on the
          retrospective US NCHS cohort. They are{" "}
          <strong>statistical associations</strong>—not biological causes, treatment
          effects, or care instructions.
        </div>
      </div>

      <div className="glass-card rounded-[24px] p-5 sm:p-6">
        <h2 className="text-base font-bold text-[#F5F8FF] sm:text-lg">
          Global SHAP Importance (Aggregated Across 300 Test Records)
        </h2>
        <p className="mt-1 text-xs text-[#8095B8]">
          Mean absolute TreeSHAP attributions summed back from 23 one-hot encoded
          columns to the 6 clinical features.
        </p>

        <div className="mt-5 space-y-3.5">
          {GLOBAL_SHAP_TABLE.map((row) => (
            <div key={row.feature}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-semibold text-[#F5F8FF]">
                  {row.label} (<code className="text-[#36D9F5]">{row.feature}</code>)
                </span>
                <span className="font-mono text-[#B7C7E2]">
                  {row.meanAbsShap.toFixed(4)} ({row.sharePct.toFixed(1)}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${row.sharePct}%`,
                    background: "linear-gradient(90deg, #168BFF, #36D9F5)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <FigureGrid figures={shapFigures} />
    </div>
  );
}

export function MethodologyView() {
  const edaFigures = FIGURES_GALLERY.filter(
    (f) =>
      f.category === "Exploratory Analysis" || f.category === "Data Quality"
  );

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-[24px] p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#F5F8FF] sm:text-xl">
          Cohort Construction, Leakage Control &amp; Calibration Pipeline
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-sm font-bold text-[#36D9F5]">
              1. Fixed-Width NCHS Cohort Parsing
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#B7C7E2]">
              Parsed <code>VS2023LINK.Public.USNUMPUB_R2024_11_27</code> (19,947 rows)
              and <code>VS2024LINK.Public.USNUMPUB_R2026_01_14</code> (19,836 rows),
              filtering to 2023 US-resident births (<code>19,743</code> rows), removing
              94 exact duplicates (<code>19,649</code>), and dropping 181 records with
              missing birth weight or gestation to reach{" "}
              <strong>{COHORT_SUMMARY.cleanCohort.toLocaleString()}</strong> clean
              records.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-sm font-bold text-[#36D9F5]">
              2. Outcome &amp; At-Birth Allowlist
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#B7C7E2]">
              Target <code>neonatal_death = 1</code> when <code>ager5</code> ∈{" "}
              {"{1, 2, 3, 4}"} (0–27 days, {COHORT_SUMMARY.neonatalCount.toLocaleString()}{" "}
              cases) vs. <code>0</code> for postneonatal 28–364 days (
              {COHORT_SUMMARY.postneonatalCount.toLocaleString()} cases). Post-birth
              columns (<code>aged</code>, <code>ager5</code>, <code>ucod</code>) are
              excluded to prevent leakage.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-sm font-bold text-[#36D9F5]">
              3. Stratified Splits &amp; Scaling
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#B7C7E2]">
              Stratified 80/10/10 partition: Train{" "}
              {COHORT_SUMMARY.splits.train.total.toLocaleString()} / Val{" "}
              {COHORT_SUMMARY.splits.val.total.toLocaleString()} / Test{" "}
              {COHORT_SUMMARY.splits.test.total.toLocaleString()}, with zero index
              intersection. StandardScaler and OneHotEncoder are fit strictly on the
              training split.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-sm font-bold text-[#36D9F5]">
              4. Calibration &amp; Uncertainty Abstention
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#B7C7E2]">
              Champion CatBoost is calibrated via 5-fold Platt sigmoid scaling (Brier
              improved to 0.1652). Predictions inside <strong>[0.23, 0.53]</strong> are
              flagged for abstention/review, raising retained-case AP to{" "}
              <strong>0.9456</strong>.
            </p>
          </div>
        </div>
      </div>

      <FigureGrid figures={edaFigures} />
    </div>
  );
}

export function AboutView() {
  return (
    <div className="space-y-6">
      <div className="glass-card rounded-[24px] p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#F5F8FF] sm:text-xl">
          About NeoRisk-XAI &amp; Important Limitations
        </h2>
        <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#B7C7E2]">
          <div className="flex items-start gap-3 rounded-2xl border border-rose-400/35 bg-rose-500/10 p-4 text-xs text-[#F5F8FF]">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FF788D]" />
            <div>
              <strong>Not a Medical Device:</strong> NeoRisk-XAI is an experimental
              academic/research prototype. It is not cleared or validated for clinical
              diagnosis, treatment selection, triage, or individual patient care.
            </div>
          </div>

          <ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed sm:text-sm">
            <li>
              <strong>Population Generalisability:</strong> Model parameters were learned
              exclusively from 2023 US NCHS linked birth–infant death records. US cohort
              evidence does <strong>not</strong> establish generalisability to India or
              any other healthcare population without external prospective validation.
            </li>
            <li>
              <strong>Numerator-Only Cohort Context:</strong> The training dataset
              comprises linked infant deaths (0–364 days) from <code>USNUMPUB</code>,
              distinguishing neonatal timing (0–27d) from postneonatal timing (28–364d)
              rather than estimating population-wide mortality across all surviving live
              births.
            </li>
            <li>
              <strong>SHAP Associations ≠ Causality:</strong> Feature attributions
              describe how the trained CatBoost ensemble weighs inputs statistically;
              they do not represent causal mechanisms or actionable interventions.
            </li>
            <li>
              <strong>Privacy-First Design:</strong> No login, no patient identifiers,
              and no persistent form storage. Session estimates exist in memory only.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
