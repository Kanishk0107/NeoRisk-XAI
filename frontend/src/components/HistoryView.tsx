"use client";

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
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-[22px] p-5">
        <div>
          <h2 className="text-lg font-bold text-[#F5F8FF]">History</h2>
          <p className="mt-0.5 text-xs text-[#B7C7E2]">
            Session-only in-memory log. Input payloads are never stored in browser
            localStorage, URLs, or server logs, and this list clears when the tab closes.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="tap-press flex min-h-[44px] items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/15 px-4 text-xs font-semibold text-[#FF788D] hover:bg-rose-500/25"
          >
            <Trash2 className="h-4 w-4" />
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-[26px] p-12 text-center">
          <History className="h-10 w-10 text-[#8095B8]" />
          <p className="mt-3 max-w-sm text-sm font-medium text-[#B7C7E2]">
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
              className="glass-card tap-press flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl p-4 text-left transition hover:border-cyan-400/45"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#F5F8FF]">
                    Session Estimate #{history.length - idx}
                  </span>
                  <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-[#B7C7E2]">
                    {entry.modelName}
                  </span>
                  {entry.needsHumanReview && (
                    <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#F4C66D]">
                      Abstention Flagged
                    </span>
                  )}
                </div>
                <div className="mt-1 text-xs text-[#8095B8]">
                  {new Date(entry.timestamp).toLocaleTimeString()} · Ref ID:{" "}
                  <code>{entry.id}</code>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-lg font-extrabold text-[#36D9F5]">
                  {entry.riskPercentage.toFixed(1)}%
                </span>
                <ArrowRight className="h-4 w-4 text-[#8095B8]" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Confirmation Dialog (Section 9) */}
      {confirmClear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setConfirmClear(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="glass-card-strong w-full max-w-sm rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#F5F8FF]">
                Clear session history?
              </h3>
              <button
                type="button"
                aria-label="Cancel"
                onClick={() => setConfirmClear(false)}
                className="rounded-full p-1 text-[#8095B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#B7C7E2]">
              This removes all {history.length} session estimate summaries from memory.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[44px] flex-1 rounded-full border border-slate-700 text-xs font-semibold text-[#B7C7E2]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[44px] flex-1 rounded-full bg-rose-600 text-xs font-bold text-white"
              >
                Clear History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
