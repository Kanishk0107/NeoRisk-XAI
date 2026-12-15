"use client";

import {
  ArrowRight,
  ArrowUpRight,
  ScanLine,
  Layers3,
  ChartNoAxesCombined,
} from "lucide-react";
import CohortPlate from "./CohortPlate";
import {
  COHORT_SUMMARY as cohort,
  TEST_METRICS_SUMMARY as metrics,
  GLOBAL_SHAP_TABLE,
} from "@/data/reportData";
import type { PageId, SessionHistoryEntry } from "@/lib/storage";

interface Props {
  displayName: string;
  history: SessionHistoryEntry[];
  onNavigate: (page: PageId) => void;
  onSelectHistoryEntry: (entry: SessionHistoryEntry) => void;
}
export default function OverviewView({
  displayName,
  onNavigate,
  history,
  onSelectHistoryEntry,
}: Props) {
  return (
    <>
      <div className="overview-hero">
        <div className="intro">
          <div className="kicker">
            <i /> US NCHS · 2023 birth cohort
          </div>
          <h1>
            Neonatal
            <br />
            Risk Atlas
          </h1>
          <p>
            Explore how birth characteristics relate to the timing of infant
            death, and trace the features behind each model estimate.
          </p>
          <button
            className="primary-action"
            onClick={() => onNavigate("predict")}
          >
            <ScanLine size={18} /> New estimate <ArrowRight size={17} />
          </button>
        </div>
        <CohortPlate />
      </div>
      <dl className="metrics">
        {[
          [
            "Cohort records",
            cohort.cleanCohort.toLocaleString("en-US"),
            "Linked infant deaths",
          ],
          [
            "Test partition",
            cohort.splits.test.total.toLocaleString("en-US"),
            "Held out for evaluation",
          ],
          [
            "Average precision",
            metrics.prAuc.toFixed(4),
            "Test precision–recall",
          ],
          ["ROC AUC", metrics.aucRoc.toFixed(4), "Test discrimination"],
        ].map(([label, value, caption]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {value}
              <small>{caption}</small>
            </dd>
          </div>
        ))}
      </dl>
      <div className="spread">
        <section>
          <div className="section-title">
            <h2>Model signals</h2>
            <button
              onClick={() => onNavigate("explainability")}
              aria-label="Explore global SHAP"
            >
              Explore <ArrowUpRight size={15} />
            </button>
          </div>
          <p className="caption">
            Share of mean absolute SHAP impact across 300 test records.
          </p>
          <div className="signal-list">
            {GLOBAL_SHAP_TABLE.slice(0, 3).map((row, i) => (
              <div key={row.feature}>
                <span>
                  {["Birth weight", "Gestational age", "Birth month"][i]}
                </span>
                <div className="track">
                  <i style={{ width: row.sharePct + "%" }} />
                </div>
                <b>{row.sharePct.toFixed(2)}%</b>
              </div>
            ))}
          </div>
        </section>
        <section>
          <div className="section-title">
            <h2>
              {displayName ? displayName + "’s notebook" : "Study notebook"}
            </h2>
            <Layers3 size={21} />
          </div>
          <button
            className="notebook-row"
            onClick={() => onNavigate("analytics")}
          >
            <ChartNoAxesCombined />
            <span>
              <b>Model evaluation</b>
              <small>Benchmarks, calibration and subgroups</small>
            </span>
            <ArrowUpRight />
          </button>
          <button
            className="notebook-row"
            onClick={() => onNavigate("methodology")}
          >
            <Layers3 />
            <span>
              <b>Research methods</b>
              <small>From linked records to calibrated estimates</small>
            </span>
            <ArrowUpRight />
          </button>
        </section>
      </div>
      {history.length > 0 && (
        <section className="recent">
          <h2>Recent estimates</h2>
          {history.slice(0, 3).map((entry) => (
            <button
              className="notebook-row"
              key={entry.id}
              onClick={() => onSelectHistoryEntry(entry)}
            >
              {new Date(entry.timestamp).toLocaleTimeString()} ·{" "}
              {entry.riskPercentage.toFixed(2)}% <ArrowUpRight />
            </button>
          ))}
        </section>
      )}
    </>
  );
}
