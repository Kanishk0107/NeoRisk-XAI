"use client";

import React, { useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eraser,
  HelpCircle,
  History,
  Home,
  Info,
  LayoutDashboard,
  Lock,
  Server,
  Sparkles,
  User,
  X,
} from "lucide-react";
import DeveloperConnect from "@/components/DeveloperConnect";
import { ModelStatusResponse } from "@/lib/api/neoriskApi";
import { PageId } from "@/lib/storage";

export interface ApiStatusInfo {
  state: "checking" | "online" | "offline";
  details?: ModelStatusResponse;
  errorMessage?: string;
  checkedAt?: string;
}

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  displayName: string;
  onClearName: () => void;
  onClearHistory: () => void;
  onReopenInstructions: () => void;
  apiStatus: ApiStatusInfo;
  onRecheckApi: () => void;
  children: React.ReactNode;
}

const DESKTOP_NAV: {
  id: PageId;
  label: string;
  shortTitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Home", shortTitle: "Home", icon: LayoutDashboard },
  { id: "predict", label: "New Prediction", shortTitle: "Predict", icon: Activity },
  { id: "analytics", label: "Analytics & Performance", shortTitle: "Analytics", icon: BarChart3 },
  { id: "explainability", label: "Explainability (Global SHAP)", shortTitle: "Global SHAP", icon: Sparkles },
  { id: "methodology", label: "Methodology", shortTitle: "Methodology", icon: BookOpen },
  { id: "history", label: "History (Session)", shortTitle: "History", icon: History },
  { id: "about", label: "About & Limitations", shortTitle: "About", icon: Info },
  { id: "more", label: "Preferences & Help", shortTitle: "More", icon: User },
];

// Exact 4-item bottom nav per MOBILE_UI_UX.md Section 4.1
const MOBILE_BOTTOM_NAV: {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Home", icon: Home },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "history", label: "History", icon: History },
  { id: "more", label: "More", icon: User },
];

export default function AppShell({
  activePage,
  onNavigate,
  displayName,
  onClearName,
  onClearHistory,
  onReopenInstructions,
  apiStatus,
  onRecheckApi,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [modal, setModal] = useState<"status" | "privacy" | null>(null);

  const currentNav =
    DESKTOP_NAV.find((n) => n.id === activePage) ?? DESKTOP_NAV[0];

  const handleSelect = (id: PageId) => {
    onNavigate(id);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar (lg+) */}
      <aside
        className={`glass-card sticky top-0 hidden h-screen shrink-0 border-r border-slate-800/80 transition-all duration-200 lg:block ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        <div className="flex h-full flex-col justify-between p-3">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2 px-1.5 pt-1">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <img
                  src="/logo.png"
                  alt="NeoRisk-XAI"
                  className="h-9 w-9 shrink-0 rounded-xl bg-white/95 object-contain p-1"
                />
                {!collapsed && (
                  <div className="min-w-0">
                    <div className="truncate text-base font-extrabold tracking-tight text-[#F5F8FF]">
                      NeoRisk-<span style={{ color: "var(--nr-cyan)" }}>XAI</span>
                    </div>
                    <div className="truncate text-[10px] font-medium text-[#8095B8]">
                      Neonatal Risk Research
                    </div>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setCollapsed((v) => !v)}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="rounded-lg border border-slate-700/70 p-1 text-[#B7C7E2] hover:bg-slate-800 hover:text-white"
              >
                {collapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            </div>

            <nav className="space-y-1" aria-label="Primary Navigation">
              {DESKTOP_NAV.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`tap-press flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-semibold transition ${
                      active
                        ? "bg-gradient-to-r from-[#168BFF]/90 to-[#36D9F5]/80 text-white shadow-md"
                        : "text-[#B7C7E2] hover:bg-slate-800/70 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 space-y-1 border-t border-slate-800/90 pt-3">
            <button
              type="button"
              onClick={onReopenInstructions}
              title="How it works"
              className="flex min-h-[38px] w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-medium text-[#8095B8] transition hover:bg-slate-800/70 hover:text-[#F5F8FF]"
            >
              <HelpCircle className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">How it works</span>}
            </button>

            <button
              type="button"
              onClick={() => {
                onRecheckApi();
                setModal("status");
              }}
              title="Model / API status"
              className="flex min-h-[38px] w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-medium text-[#8095B8] transition hover:bg-slate-800/70 hover:text-[#F5F8FF]"
            >
              <Server className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">Model / API status</span>}
            </button>

            <button
              type="button"
              onClick={onClearHistory}
              title="Clear session history"
              className="flex min-h-[38px] w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-medium text-[#8095B8] transition hover:bg-slate-800/70 hover:text-[#F4C66D]"
            >
              <Eraser className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">Clear session history</span>}
            </button>

            <button
              type="button"
              onClick={() => setModal("privacy")}
              title="Privacy notice"
              className="flex min-h-[38px] w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-medium text-[#8095B8] transition hover:bg-slate-800/70 hover:text-[#F5F8FF]"
            >
              <Lock className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">Privacy notice</span>}
            </button>

            {!collapsed && (
              <div className="mt-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-[11px] font-semibold text-[#F4C66D]">
                Research Prototype · Non-Clinical
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="glass-card sticky top-0 z-30 border-b border-slate-800/80 px-4 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/logo.png"
                alt="NeoRisk-XAI"
                className="h-8 w-8 shrink-0 rounded-xl bg-white/95 object-contain p-0.5 lg:hidden"
              />
              <div className="min-w-0">
                <div className="hidden text-[11px] font-semibold tracking-wide text-[#36D9F5] uppercase sm:block">
                  NeoRisk-XAI / {currentNav.shortTitle}
                </div>
                <h1 className="truncate text-base font-bold text-[#F5F8FF] sm:text-lg">
                  {currentNav.label}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onRecheckApi();
                  setModal("status");
                }}
                className="tap-press flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/80 px-3 py-1 text-xs font-medium text-[#F5F8FF] hover:border-cyan-400/40"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    apiStatus.state === "online"
                      ? "bg-[#42D6A0]"
                      : apiStatus.state === "checking"
                      ? "animate-pulse bg-[#F4C66D]"
                      : "bg-[#FF788D]"
                  }`}
                />
                <span>
                  {apiStatus.state === "online"
                    ? "API Online"
                    : apiStatus.state === "checking"
                    ? "Checking..."
                    : "API Offline"}
                </span>
              </button>

              {displayName ? (
                <div className="hidden items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs text-[#B7C7E2] sm:flex">
                  <span>
                    Hello, <strong className="text-[#F5F8FF]">{displayName}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={onClearName}
                    className="text-[11px] font-semibold text-[#36D9F5] underline-offset-2 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="pb-safe-nav mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-6 sm:py-6 lg:pb-8">
          {children}
          <div className="mt-6">
            <DeveloperConnect />
          </div>
        </main>

        <footer className="hidden border-t border-slate-800/80 px-4 py-4 text-center text-xs text-[#8095B8] lg:block">
          NeoRisk-XAI · Experimental Research Prototype (Not a Medical Device) · US
          NCHS 2023 Linked Birth–Infant Death Cohort
        </footer>
      </div>

      {/* Mobile 4-Item Bottom Navigation (< lg) per Section 4.1 */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="bottom-tab-safe fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#030817]/90 px-2 pt-1.5 backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {MOBILE_BOTTOM_NAV.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              activePage === tab.id ||
              (tab.id === "more" &&
                (activePage === "more" ||
                  activePage === "explainability" ||
                  activePage === "methodology" ||
                  activePage === "about")) ||
              (tab.id === "overview" && activePage === "predict");

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelect(tab.id)}
                className={`tap-press flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition ${
                  isActive
                    ? "bg-blue-500/20 text-[#36D9F5]"
                    : "text-[#8095B8] hover:text-[#F5F8FF]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-semibold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="glass-card-strong w-full max-w-lg rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#F5F8FF]">
                {modal === "status"
                  ? "Model & Inference API Status"
                  : "Privacy & Data Handling Notice"}
              </h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setModal(null)}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-slate-700 text-[#B7C7E2] hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modal === "status" ? (
              <div className="mt-4 space-y-2.5 text-xs text-[#B7C7E2]">
                <div className="flex justify-between border-b border-slate-800 py-1.5">
                  <span>API Endpoint</span>
                  <code className="text-[#36D9F5]">/api/predict</code>
                </div>
                <div className="flex justify-between border-b border-slate-800 py-1.5">
                  <span>Connection Status</span>
                  <strong
                    style={{
                      color:
                        apiStatus.state === "online"
                          ? "var(--nr-green)"
                          : "var(--nr-error)",
                    }}
                  >
                    {apiStatus.state.toUpperCase()}
                  </strong>
                </div>
                <div className="flex justify-between border-b border-slate-800 py-1.5">
                  <span>Active Model</span>
                  <span>
                    {apiStatus.details?.schema.model_name ?? "UNVERIFIED"} (Platt
                    Calibrated)
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-800 py-1.5">
                  <span>Decision Threshold</span>
                  <span>
                    {apiStatus.details?.schema.decision_threshold !== undefined
                      ? apiStatus.details.schema.decision_threshold.toFixed(2)
                      : "UNVERIFIED"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span>Last Checked</span>
                  <span>{apiStatus.checkedAt ?? "Just now"}</span>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#B7C7E2]">
                <p>
                  • <strong>No Authentication:</strong> NeoRisk-XAI never asks for an
                  email, phone number, password, or hospital identifier.
                </p>
                <p>
                  • <strong>Local Greeting Only:</strong> Any optional display name
                  stays in browser <code>localStorage</code> and is never transmitted to{" "}
                  <code>/api/predict</code>.
                </p>
                <p>
                  • <strong>Session-Only History:</strong> Prediction inputs and
                  results are kept in memory for the active session only and disappear
                  when the tab closes.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
