"use client";

import React, { useCallback, useEffect, useState } from "react";
import AppShell, { ApiStatusInfo } from "@/components/AppShell";
import HistoryView from "@/components/HistoryView";
import MoreView from "@/components/MoreView";
import {
  InstructionsPage,
  IntroCarousel,
  NameEntryPage,
  SplashScreen,
} from "@/components/OnboardingFlow";
import OverviewView from "@/components/OverviewView";
import PredictorView from "@/components/PredictorView";
import {
  AboutView,
  ExplainabilityView,
  MethodologyView,
  PerformanceView,
} from "@/components/ResearchViews";
import { getModelStatus, NeoRiskApiError } from "@/lib/api/neoriskApi";
import { PredictionResult } from "@/lib/neoriskModel";
import {
  getOnboardingComplete,
  getSplashSeen,
  getStoredDisplayName,
  markOnboardingComplete,
  markSplashSeen,
  PageId,
  SessionHistoryEntry,
  setStoredDisplayName,
} from "@/lib/storage";

type BootStep =
  | "booting"
  | "splash"
  | "intro"
  | "how_it_works"
  | "name_entry"
  | "home";

export default function HomePage() {
  const [flowStep, setFlowStep] = useState<BootStep>("booting");
  const [introSlide, setIntroSlide] = useState<number>(0);
  const [reopenedHowItWorks, setReopenedHowItWorks] = useState(false);

  const [activePage, setActivePage] = useState<PageId>("overview");
  const [displayName, setDisplayName] = useState("");
  // Session-only in-memory history (Section 9 & 15 — never persisted to localStorage)
  const [sessionHistory, setSessionHistory] = useState<SessionHistoryEntry[]>([]);
  const [inspectedResult, setInspectedResult] =
    useState<PredictionResult | null>(null);
  const [apiStatus, setApiStatus] = useState<ApiStatusInfo>({ state: "checking" });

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

    const onboardingDone = getOnboardingComplete();
    if (onboardingDone) {
      // Returning visit: skip splash & onboarding immediately -> Home (Section 3.1)
      setFlowStep("home");
      return;
    }

    const splashAlreadySeen = getSplashSeen();
    if (splashAlreadySeen) {
      // Splash seen previously, resume onboarding at Intro Slide 1 (Section 15)
      setFlowStep("intro");
      return;
    }

    // First-ever launch: show splash once for ~1.35s, record flag, then enter Intro Slide 1
    setFlowStep("splash");
    const timer = window.setTimeout(() => {
      markSplashSeen();
      setFlowStep("intro");
    }, 1350);
    return () => window.clearTimeout(timer);
  }, [checkApiStatus]);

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
    setActivePage("predict");
  };

  const handleClearName = () => {
    setStoredDisplayName("");
    setDisplayName("");
  };

  const handleUpdateName = (name: string) => {
    setStoredDisplayName(name);
    setDisplayName(name);
  };

  if (flowStep === "booting") {
    return <div className="min-h-screen" style={{ backgroundColor: "var(--nr-bg-deep)" }} />;
  }

  if (flowStep === "splash") {
    return <SplashScreen />;
  }

  if (flowStep === "intro") {
    return (
      <IntroCarousel
        initialSlide={introSlide}
        onSlideChange={setIntroSlide}
        onFinishToHowItWorks={() => setFlowStep("how_it_works")}
        onSkipToHowItWorks={() => setFlowStep("how_it_works")}
      />
    );
  }

  if (flowStep === "how_it_works") {
    return (
      <InstructionsPage
        isMandatoryFirstVisit={true}
        onBackToCarousel={() => setFlowStep("intro")}
        onAcknowledge={() => setFlowStep("name_entry")}
      />
    );
  }

  if (flowStep === "name_entry") {
    return (
      <NameEntryPage
        initialName={displayName}
        onComplete={(name) => {
          setStoredDisplayName(name);
          setDisplayName(name);
          markOnboardingComplete();
          setFlowStep("home");
          setActivePage("overview");
        }}
      />
    );
  }

  if (reopenedHowItWorks) {
    return (
      <InstructionsPage
        isMandatoryFirstVisit={false}
        onAcknowledge={() => setReopenedHowItWorks(false)}
        onCloseReopened={() => setReopenedHowItWorks(false)}
      />
    );
  }

  return (
    <AppShell
      activePage={activePage}
      onNavigate={(page) => {
        if (page !== "predict") setInspectedResult(null);
        setActivePage(page);
      }}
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
          onNavigate={setActivePage}
          onSelectHistoryEntry={handleInspectHistoryEntry}
        />
      )}
      {activePage === "predict" && (
        <PredictorView
          inspectedResult={inspectedResult}
          onClearInspected={() => setInspectedResult(null)}
          onRecordEstimate={handleRecordEstimate}
          onNavigate={setActivePage}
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
          displayName={displayName}
          onUpdateName={handleUpdateName}
          onClearName={handleClearName}
          onClearHistory={() => setSessionHistory([])}
          historyCount={sessionHistory.length}
          onNavigate={setActivePage}
          onReopenInstructions={() => setReopenedHowItWorks(true)}
          apiStatus={apiStatus}
          onRecheckApi={() => void checkApiStatus()}
        />
      )}
    </AppShell>
  );
}
