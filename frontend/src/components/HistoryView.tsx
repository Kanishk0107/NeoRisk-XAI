"use client";

import {StudyDialog} from "./StudyDialog";
import React, { useState } from "react";
import { ArrowRight, History, Trash2, X } from "lucide-react";
import { SessionHistoryEntry } from "@/lib/storage";

interface HistoryViewProps {
  history: SessionHistoryEntry[];
  onClearHistory: () => void;
  onInspectEntry: (entry: SessionHistoryEntry) => void;
}

export default function HistoryView({
  history,
  onClearHistory,
  onInspectEntry,
}: HistoryViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-5">
      <div className="study-panel flex flex-wrap items-center justify-between gap-4 rounded-md p-5">
        <div>
          <h2 className="text-lg font-bold text-ink">History</h2>
          <p className="mt-0.5 text-xs text-body">
            Session-only in-memory log. Input payloads are never stored in browser
            localStorage, URLs, or server logs, and this list clears when the tab closes.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="tap-press flex min-h-[44px] items-center gap-1.5 rounded-md border border-rose-400/35 bg-rose-500/15 px-4 text-xs font-semibold text-danger hover:bg-rose-500/25"
          >
            <Trash2 className="h-4 w-4" />
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="study-panel flex flex-col items-center justify-center rounded-md p-12 text-center">
          <History className="h-10 w-10 text-muted" />
          <p className="mt-3 max-w-sm text-sm font-medium text-body">
            No estimates in this session yet. Start a new prediction to see it here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry, idx) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onInspectEntry(entry)}
              className="study-panel tap-press flex min-h-[68px] w-full items-center justify-between gap-4 rounded-md p-4 text-left transition hover:border-cyan-400/45"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-ink">
                    Session Estimate #{history.length - idx}
                  </span>
                  <span className="rounded-md border border-line bg-inset px-2.5 py-0.5 text-xs font-medium text-body">
                    {entry.modelName}
                  </span>
                  {entry.needsHumanReview && (
                    <span className="rounded-md border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-ochre">
                      Abstention Flagged
                    </span>
                  )}
                </div>
                <div className="mt-1 text-xs text-muted">
                  {new Date(entry.timestamp).toLocaleTimeString()} · Ref ID:{" "}
                  <code>{entry.id}</code>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-lg font-extrabold text-accent">
                  {entry.riskPercentage.toFixed(1)}%
                </span>
                <ArrowRight className="h-4 w-4 text-muted" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Confirmation Dialog (Section 9) */}
      {confirmClear && (
        <StudyDialog label="Clear session history" onClose={() => setConfirmClear(false)}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">
                Clear session history?
              </h3>
              <button
                type="button"
                aria-label="Cancel"
                onClick={() => setConfirmClear(false)}
                className="rounded-md p-1 text-muted hover:text-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-body">
              This removes all {history.length} session estimate summaries from memory.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[44px] flex-1 rounded-md border border-line text-xs font-semibold text-body"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[44px] flex-1 rounded-md bg-rose-600 text-xs font-bold text-ink"
              >
                Clear History
              </button>
            </div>
        </StudyDialog>
      )}
    </div>
  );
}
