"use client";

import AtlasMark from "./AtlasMark";
import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  BookOpen,
  ChartNoAxesCombined,
  ChevronRight,
  Compass,
  Database,
  FlaskConical,
  History,
  Info,
  Layers3,
  Menu,
  PanelLeft,
  Settings2,
  X,
} from "lucide-react";
import type { ModelStatusResponse } from "@/lib/api/neoriskApi";
import type { PageId } from "@/lib/storage";
import DeveloperConnect from "./DeveloperConnect";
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

const navigation = [
  { id: "overview", label: "Atlas overview", icon: Compass },
  { id: "predict", label: "New estimate", icon: Activity },
  { id: "history", label: "Session history", icon: History },
  { id: "analytics", label: "Model evaluation", icon: ChartNoAxesCombined },
  { id: "explainability", label: "Feature attribution", icon: Layers3 },
  { id: "methodology", label: "Research methods", icon: BookOpen },
  { id: "about", label: "Study limitations", icon: Info },
  { id: "more", label: "Preferences & help", icon: Settings2 },
] as const;
function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <AtlasMark />
      </span>
      NeoRisk<span className="brand-xai">XAI</span>
    </span>
  );
}
export default function AppShell({
  activePage,
  onNavigate,
  apiStatus,
  children,
  onRecheckApi,
}: AppShellProps) {
  const [compact, setCompact] = useState(false);
  const [panel, setPanel] = useState<"menu" | "status" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = navigation.find((item) => item.id === activePage)!;
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  function navigate(page: PageId) {
    setPanel(null);
    onNavigate(page);
    window.scrollTo(0, 0);
  }
  function links() {
    return (
      <nav aria-label="Workspace navigation">
        {navigation.map(({ id, label, icon: Icon }, i) => (
          <React.Fragment key={id}>
            {(i === 0 || i === 3 || i === 7) && (
              <div className="nav-label">
                {i === 0
                  ? "Workspace"
                  : i === 3
                    ? "Research library"
                    : "Settings"}
              </div>
            )}
            <button
              aria-label={label}
              title={label}
              aria-current={id === activePage ? "page" : undefined}
              onClick={() => navigate(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          </React.Fragment>
        ))}
      </nav>
    );
  }
  return (
    <div className={"atlas-shell" + (compact ? " compact" : "")}>
      <a
        className="skip"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <aside className="rail">
        <button
          className="brand-link"
          title="Atlas home"
          onClick={() => navigate("overview")}
        >
          <Brand />
        </button>
        {links()}
        <div className="rail-foot">
          <FlaskConical size={19} />
          <div>
            <b>Research prototype</b>
            <small>For non-clinical use</small>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button
            className="rail-toggle"
            aria-label="Toggle sidebar"
            onClick={() => setCompact(!compact)}
          >
            <PanelLeft size={19} />
          </button>
          <button
            className="mobile-toggle"
            aria-label="Open navigation"
            onClick={() => setPanel("menu")}
          >
            <Menu size={22} />
          </button>
          <span className="crumb">Research workspace</span>
          <ChevronRight size={14} />
          <strong>{current.label}</strong>
          <button
            className="model-status"
            onClick={() => {
              onRecheckApi();
              setPanel("status");
            }}
          >
            <i data-state={apiStatus.state} />
            Model {apiStatus.state}
          </button>
        </header>
        <main id="main" tabIndex={-1} className="content">
          {activePage !== "overview" && (
            <h1 className="page-title">{current.label}</h1>
          )}
          {children}
        </main>
        <footer className="foot">
          <DeveloperConnect compact />
          <p>US NCHS linked birth–infant death records · Research use only</p>
        </footer>
      </div>
      <dialog
        ref={dialog}
        className="atlas-dialog"
        onClose={() => setPanel(null)}
        onClick={(event) => {
          if (event.target === dialog.current) setPanel(null);
        }}
        aria-label={panel === "menu" ? "Navigation" : "Model status"}
      >
        <div className="dialog-title">
          {panel === "menu" ? <Brand /> : <h2>Inference service</h2>}
          <button
            autoFocus
            aria-label="Close dialog"
            onClick={() => setPanel(null)}
          >
            <X />
          </button>
        </div>
        {panel === "menu" ? (
          links()
        ) : (
          <>
            <p>
              <Database size={18} />{" "}
              {apiStatus.details?.schema.model_name ?? "Model service"} ·{" "}
              {apiStatus.state}
            </p>
            <p>
              Inference endpoint <code>/api/predict</code>
            </p>
            <p>Last checked {apiStatus.checkedAt ?? "Checking…"}</p>
            {apiStatus.errorMessage && (
              <p role="alert">{apiStatus.errorMessage}</p>
            )}
            <button className="primary-action" onClick={onRecheckApi}>
              Check again
            </button>
          </>
        )}
      </dialog>
    </div>
  );
}
