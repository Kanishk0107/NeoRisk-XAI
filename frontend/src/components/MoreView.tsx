"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Eraser,
  HelpCircle,
  Info,
  Lock,
  Server,
  Sparkles,
  User,
} from "lucide-react";
import { ApiStatusInfo } from "@/components/AppShell";
import { PageId, sanitizeDisplayName } from "@/lib/storage";

interface MoreViewProps {
  displayName: string;
  onUpdateName: (name: string) => void;
  onClearName: () => void;
  onClearHistory: () => void;
  historyCount: number;
  onNavigate: (page: PageId) => void;
  onReplaySplash: () => void;
  onReopenInstructions: () => void;
  apiStatus: ApiStatusInfo;
  onRecheckApi: () => void;
}

export default function MoreView({
  displayName,
  onUpdateName,
  onClearName,
  onClearHistory,
  historyCount,
  onNavigate,
  onReplaySplash,
  onReopenInstructions,
  apiStatus,
  onRecheckApi,
}: MoreViewProps) {
  const [draftName, setDraftName] = useState(displayName);
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSaved, setNameSaved] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const res = sanitizeDisplayName(draftName);
    if (!res.valid) {
      setNameError(res.error ?? "Invalid name.");
      return;
    }
    setNameError(null);
    onUpdateName(res.cleaned);
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Local Display Name Preferences (NOT an account profile — Section 10) */}
      <form
        onSubmit={handleSaveName}
        className="study-panel rounded-md p-5 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-500/20 text-accent">
            <User className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-ink">
              Local Display Name Preference
            </h2>
            <p className="text-xs text-muted">
              Shown on your study notebook and stored in this browser.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            maxLength={40}
            value={draftName}
            aria-label="Local display name" placeholder="Your name (optional)"
            onChange={(e) => {
              setDraftName(e.target.value);
              setNameError(null);
            }}
            className="min-h-[46px] flex-1 rounded-md border border-line bg-inset px-3.5 text-base text-ink placeholder-[#8095B8] focus:border-accent focus:outline-none sm:text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="action-fill tap-press min-h-[46px] flex-1 rounded-md px-5 text-xs font-bold text-ink sm:flex-none"
            >
              {nameSaved ? "Saved" : "Save Name"}
            </button>
            {displayName && (
              <button
                type="button"
                onClick={() => {
                  onClearName();
                  setDraftName("");
                }}
                className="min-h-[46px] rounded-md border border-line px-4 text-xs font-semibold text-body hover:text-accent"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        {nameError && (
          <p className="mt-2 text-xs text-danger" role="alert">
            {nameError}
          </p>
        )}
      </form>

      {/* Research Pages */}
      <div className="study-panel rounded-md p-4 sm:p-5">
        <h3 className="mb-3 px-1 text-xs font-bold tracking-wide text-muted uppercase">
          Research &amp; Explainability
        </h3>
        <div className="space-y-2">
          {[
            {
              id: "explainability" as PageId,
              title: "Global Explainability (SHAP)",
              sub: "Feature importance ranking, beeswarm & dependence curves",
              icon: Sparkles,
            },
            {
              id: "methodology" as PageId,
              title: "Research Methodology",
              sub: "US NCHS cohort parsing, leakage prevention & calibration",
              icon: BookOpen,
            },
            {
              id: "about" as PageId,
              title: "About NeoRisk-XAI & Limitations",
              sub: "Non-clinical scope, cohort framing & generalisability limits",
              icon: Info,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="tap-press flex min-h-[54px] w-full items-center justify-between rounded-md border border-line bg-inset px-4 py-2.5 text-left transition hover:border-cyan-400/40"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <div className="text-sm font-bold text-ink">
                      {item.title}
                    </div>
                    <div className="text-xs text-muted">{item.sub}</div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Help, Status & Privacy */}
      <div className="study-panel space-y-3 rounded-md p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-ink">
            <Server className="h-4 w-4 text-accent" />
            Model / API Status
          </div>
          <button
            type="button"
            onClick={onRecheckApi}
            className="rounded-md border border-line px-3 py-1 text-xs font-semibold text-accent hover:border-cyan-400/40"
          >
            Refresh Status
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-md border border-line bg-inset p-3.5 text-xs">
          <div className="text-muted">Status</div>
          <div
            className="text-right font-bold"
            style={{
              color:
                apiStatus.state === "online" ? "var(--nr-green)" : "var(--nr-error)",
            }}
          >
            {apiStatus.state.toUpperCase()}
          </div>
          <div className="text-muted">Model</div>
          <div className="text-right text-ink">
            {apiStatus.details?.schema.model_name ?? "UNVERIFIED"}
          </div>
          <div className="text-muted">Threshold</div>
          <div className="text-right text-ink">
            {apiStatus.details?.schema.decision_threshold !== undefined
              ? apiStatus.details.schema.decision_threshold.toFixed(2)
              : "UNVERIFIED"}
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-md border border-line bg-inset p-3.5 text-xs leading-relaxed text-body">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <strong>Privacy &amp; Data Handling:</strong> No accounts, no patient
            identifiers, and no persistent form storage. Session estimates stay in
            memory only.
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
          <button type="button" className="min-h-[44px] rounded-md border border-line px-4 text-sm" onClick={onReplaySplash}>Replay atlas introduction</button>
          <button
            type="button"
            onClick={onReopenInstructions}
            className="tap-press flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-line bg-inset text-xs font-semibold text-ink hover:border-cyan-400/40"
          >
            <HelpCircle className="h-4 w-4 text-accent" />
            Reopen &ldquo;How It Works&rdquo;
          </button>

          <button
            type="button"
            onClick={onClearHistory}
            disabled={historyCount === 0}
            className="tap-press flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-rose-400/30 bg-rose-500/10 text-xs font-semibold text-danger disabled:opacity-40"
          >
            <Eraser className="h-4 w-4" />
            Clear Session History ({historyCount})
          </button>
        </div>

        <div className="pt-2 text-center text-xs text-muted">
          NeoRisk-XAI Web Workbench · Build v1.0.0 · Retrospective Research Prototype
        </div>
      </div>
    </div>
  );
}
