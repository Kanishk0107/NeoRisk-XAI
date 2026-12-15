"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import AtlasSplash from "@/components/AtlasSplash";
import AppShell, { ApiStatusInfo } from "@/components/AppShell";
import { InstructionsPage } from "@/components/OnboardingFlow";
import OverviewView from "@/components/OverviewView";
import { getModelStatus, NeoRiskApiError } from "@/lib/api/neoriskApi";
import { PredictionResult } from "@/lib/neoriskModel";
import {
  getStoredDisplayName,
  PageId,
  SessionHistoryEntry,
  setStoredDisplayName,
} from "@/lib/storage";

const HistoryView = dynamic(() => import("@/components/HistoryView"));
const MoreView = dynamic(() => import("@/components/MoreView"));
const PredictorView = dynamic(() => import("@/components/PredictorView"));
const AboutView = dynamic(() =>
  import("@/components/ResearchViews").then((module) => module.AboutView),
);
const ExplainabilityView = dynamic(() =>
  import("@/components/ResearchViews").then(
    (module) => module.ExplainabilityView,
  ),
);
const MethodologyView = dynamic(() =>
  import("@/components/ResearchViews").then((module) => module.MethodologyView),
);
const PerformanceView = dynamic(() =>
  import("@/components/ResearchViews").then((module) => module.PerformanceView),
);

export default function HomePage() {
  const [showSplash, setShowSplash] = useState(false);
  const dismissSplash = useCallback(() => setShowSplash(false), []);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("neorisk.atlas.intro.v2")) return;
      sessionStorage.setItem("neorisk.atlas.intro.v2", "seen");
    } catch {
      /* The atlas also works when storage is unavailable. */
    }
    setShowSplash(true);
  }, []);
  const [reopenedHowItWorks, setReopenedHowItWorks] = useState(false);

  const [activePage, setActivePage] = useState<PageId>("overview");
  const [displayName, setDisplayName] = useState("");
  // Session-only in-memory history (Section 9 & 15 — never persisted to localStorage)
  const [sessionHistory, setSessionHistory] = useState<SessionHistoryEntry[]>(
    [],
  );
  const [inspectedResult, setInspectedResult] =
    useState<PredictionResult | null>(null);
  const [apiStatus, setApiStatus] = useState<ApiStatusInfo>({
    state: "checking",
  });

  const checkApiStatus = useCallback(async () => {
    setApiStatus((prev) => ({ ...prev, state: "checking" }));
    try {
      const details = await getModelStatus();
      setApiStatus({
        state: "online",
        details,
        checkedAt: new Date().toLocaleTimeString(),
      });
    } catch (err) {
      setApiStatus({
        state: "offline",
        errorMessage:
          err instanceof NeoRiskApiError ? err.message : "Service unavailable",
        checkedAt: new Date().toLocaleTimeString(),
      });
    }
  }, []);

  useEffect(() => {
    setDisplayName(getStoredDisplayName());
    void checkApiStatus();
  }, [checkApiStatus]);

  useEffect(() => {
    const readLocation = () => {
      const page = window.location.hash.slice(1);
      const pages: PageId[] = [
        "overview",
        "predict",
        "analytics",
        "history",
        "explainability",
        "methodology",
        "about",
        "more",
      ];
      setActivePage(pages.find((item) => item === page) ?? "overview");
      setReopenedHowItWorks(false);
      window.scrollTo(0, 0);
    };
    readLocation();
    window.addEventListener("hashchange", readLocation);
    return () => window.removeEventListener("hashchange", readLocation);
  }, []);

  const navigate = (page: PageId) => {
    if (page !== "predict") setInspectedResult(null);
    window.location.hash = page;
    setActivePage(page);
    window.scrollTo(0, 0);
  };

  const handleRecordEstimate = (result: PredictionResult) => {
    const entry: SessionHistoryEntry = {
      id: `sess-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      modelName: result.model_name,
      riskProbability: result.risk_probability,
      riskPercentage: result.risk_percentage,
      needsHumanReview: result.needs_human_review,
      result,
    };
    setSessionHistory((prev) => [entry, ...prev].slice(0, 30));
  };

  const handleInspectHistoryEntry = (entry: SessionHistoryEntry) => {
    setInspectedResult(entry.result);
    navigate("predict");
  };

  const handleClearName = () => {
    setStoredDisplayName("");
    setDisplayName("");
  };

  const handleUpdateName = (name: string) => {
    setStoredDisplayName(name);
    setDisplayName(name);
  };

  if (reopenedHowItWorks) {
    return <InstructionsPage onClose={() => setReopenedHowItWorks(false)} />;
  }

  return (
    <>
      {showSplash && <AtlasSplash onDismiss={dismissSplash} />}
      <AppShell
        activePage={activePage}
        onNavigate={navigate}
        displayName={displayName}
        onClearName={handleClearName}
        onClearHistory={() => setSessionHistory([])}
        onReopenInstructions={() => setReopenedHowItWorks(true)}
        apiStatus={apiStatus}
        onRecheckApi={() => void checkApiStatus()}
      >
        {activePage === "overview" && (
          <OverviewView
            displayName={displayName}
            history={sessionHistory}
            onNavigate={navigate}
            onSelectHistoryEntry={handleInspectHistoryEntry}
          />
        )}
        {activePage === "predict" && (
          <PredictorView
            inspectedResult={inspectedResult}
            onClearInspected={() => setInspectedResult(null)}
            onRecordEstimate={handleRecordEstimate}
            onNavigate={navigate}
          />
        )}
        {activePage === "analytics" && <PerformanceView />}
        {activePage === "history" && (
          <HistoryView
            history={sessionHistory}
            onClearHistory={() => setSessionHistory([])}
            onInspectEntry={handleInspectHistoryEntry}
          />
        )}
        {activePage === "explainability" && <ExplainabilityView />}
        {activePage === "methodology" && <MethodologyView />}
        {activePage === "about" && <AboutView />}
        {activePage === "more" && (
          <MoreView
            onReplaySplash={() => setShowSplash(true)}
            displayName={displayName}
            onUpdateName={handleUpdateName}
            onClearName={handleClearName}
            onClearHistory={() => setSessionHistory([])}
            historyCount={sessionHistory.length}
            onNavigate={navigate}
            onReopenInstructions={() => setReopenedHowItWorks(true)}
            apiStatus={apiStatus}
            onRecheckApi={() => void checkApiStatus()}
          />
        )}
      </AppShell>
    </>
  );
}
