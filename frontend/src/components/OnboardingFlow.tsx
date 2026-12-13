"use client";

import React, { useRef, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart2,
  FileText,
  ShieldAlert,
  Sparkles,
  User,
} from "lucide-react";
import { sanitizeDisplayName } from "@/lib/storage";

/* ---------------- 1. First-Launch-Only Splash Screen (Section 3.2) ---------------- */
export function SplashScreen() {
  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden px-6 py-12 text-center"
      style={{ backgroundColor: "var(--nr-bg-deep)" }}
    >
      <div />

      <div className="relative z-10 flex flex-col items-center transition-all duration-500">
        <div className="relative flex h-32 w-32 items-center justify-center">
          <div
            className="absolute inset-0 rounded-full blur-2xl"
            style={{ background: "rgba(54, 217, 245, 0.28)" }}
          />
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-cyan-300/40 bg-white/95 p-3 shadow-2xl">
            <img
              src="/logo.png"
              alt="NeoRisk-XAI Emblem"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        <h1 className="mt-6 text-3xl font-black tracking-tight text-[#F5F8FF]">
          NeoRisk-<span style={{ color: "var(--nr-cyan)" }}>XAI</span>
        </h1>
        <p className="mt-1.5 text-sm font-medium tracking-wide text-[#B7C7E2]">
          Predict · Understand · Care
        </p>
      </div>

      <p className="relative z-10 text-xs font-medium text-[#8095B8]">
        Powered by AI for Healthier Tomorrow
      </p>

      {/* Curved blue planetary/horizon glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 left-1/2 h-72 w-[145%] -translate-x-1/2 rounded-[100%] border-t border-cyan-400/40 bg-gradient-to-t from-blue-600/25 via-cyan-400/10 to-transparent"
      />
    </div>
  );
}

/* ---------------- 2. Four-Slide Intro Carousel (Section 3.3) ---------------- */
interface IntroCarouselProps {
  initialSlide: number;
  onSlideChange: (idx: number) => void;
  onFinishToHowItWorks: () => void;
  onSkipToHowItWorks: () => void;
}

const SLIDES = [
  {
    title: "Smarter Care for a Healthier Tomorrow",
    body: "Explore an AI research model designed to estimate neonatal risk from recorded birth characteristics.",
    cta: "Next",
  },
  {
    title: "Understand the estimate",
    body: "See the model output alongside the information that influenced it.",
    cta: "Next",
  },
  {
    title: "Explore the factors",
    body: "Explainable AI helps reveal how input features contributed to a model output.",
    cta: "Next",
  },
  {
    title: "Research with transparency",
    body: "Review model performance, methodology and limitations alongside every result.",
    cta: "Continue",
  },
];

function SlideVisual({ index }: { index: number }) {
  if (index === 0) {
    // Calm neonatal emblem illustration (respectful, abstract, no fake metrics)
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-b from-[#0A1A34] to-[#050B18] p-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(54,217,245,0.2),transparent_60%)]" />
        <div className="relative flex flex-col items-center">
          <div className="flex h-32 w-32 items-center justify-center rounded-full border border-cyan-300/35 bg-white/95 p-3 shadow-2xl">
            <img
              src="/logo.png"
              alt="Calm neonatal protective network emblem"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="mt-4 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-[#B7C7E2]">
            Retrospective US Birth–Infant Death Cohort
          </span>
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-b from-[#0A1A34] to-[#050B18] p-6">
        <svg viewBox="0 0 240 160" className="h-44 w-full max-w-[260px]" aria-hidden="true">
          <defs>
            <linearGradient id="ringSlide2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#36D9F5" />
              <stop offset="55%" stopColor="#168BFF" />
              <stop offset="100%" stopColor="#9A78FF" />
            </linearGradient>
          </defs>
          <circle cx="120" cy="80" r="52" fill="none" stroke="rgba(112,174,255,0.18)" strokeWidth="10" />
          <circle
            cx="120"
            cy="80"
            r="52"
            fill="none"
            stroke="url(#ringSlide2)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="220 330"
            transform="rotate(-90 120 80)"
          />
          <circle cx="48" cy="48" r="4" fill="#36D9F5" opacity="0.8" />
          <circle cx="192" cy="42" r="5" fill="#9A78FF" opacity="0.8" />
          <circle cx="196" cy="118" r="4" fill="#168BFF" opacity="0.8" />
          <line x1="48" y1="48" x2="80" y2="64" stroke="rgba(54,217,245,0.35)" strokeWidth="1.5" />
          <line x1="192" y1="42" x2="162" y2="62" stroke="rgba(154,120,255,0.35)" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-b from-[#0A1A34] to-[#050B18] p-6">
        <div className="w-full max-w-[240px] space-y-3" aria-hidden="true">
          {[
            { w: "84%", color: "from-cyan-400 to-blue-500" },
            { w: "62%", color: "from-blue-500 to-indigo-400" },
            { w: "38%", color: "from-violet-400 to-blue-400" },
            { w: "24%", color: "from-cyan-300 to-sky-500" },
          ].map((bar, i) => (
            <div key={i} className="space-y-1">
              <div className="h-2 w-20 rounded-full bg-slate-700/70" />
              <div className="h-3 w-full rounded-full bg-slate-800/80 p-0.5">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${bar.color}`}
                  style={{ width: bar.w }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-b from-[#0A1A34] to-[#050B18] p-6">
      <svg viewBox="0 0 240 150" className="h-44 w-full max-w-[260px]" aria-hidden="true">
        <line x1="28" y1="120" x2="212" y2="120" stroke="rgba(128,149,184,0.3)" strokeWidth="1.5" />
        <line x1="28" y1="24" x2="28" y2="120" stroke="rgba(128,149,184,0.3)" strokeWidth="1.5" />
        <path
          d="M28 112 C 62 96, 84 62, 120 56 C 156 50, 182 36, 210 26"
          fill="none"
          stroke="#36D9F5"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M28 116 L 210 34"
          fill="none"
          stroke="rgba(154,120,255,0.45)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <circle cx="120" cy="56" r="5" fill="#168BFF" stroke="#F5F8FF" strokeWidth="1.5" />
        <circle cx="210" cy="26" r="5" fill="#36D9F5" stroke="#F5F8FF" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export function IntroCarousel({
  initialSlide,
  onSlideChange,
  onFinishToHowItWorks,
  onSkipToHowItWorks,
}: IntroCarouselProps) {
  const [locked, setLocked] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const slide = SLIDES[initialSlide] ?? SLIDES[0];

  const moveSlide = (nextIdx: number) => {
    if (locked) return;
    setLocked(true);
    onSlideChange(nextIdx);
    window.setTimeout(() => setLocked(false), 260);
  };

  const handleNext = () => {
    if (initialSlide < SLIDES.length - 1) {
      moveSlide(initialSlide + 1);
    } else if (!locked) {
      setLocked(true);
      onFinishToHowItWorks();
    }
  };

  const handleBack = () => {
    if (initialSlide > 0) moveSlide(initialSlide - 1);
  };

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6"
      onTouchStart={(e) => {
        touchStartX.current = e.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (dx < -45) handleNext();
        else if (dx > 45 && initialSlide > 0) handleBack();
      }}
    >
      <div className="glass-card-strong flex min-h-[580px] w-full max-w-md flex-col justify-between rounded-[30px] p-5 sm:p-7">
        {/* Top Row: Back (slides 2-4) + Skip (all slides -> How It Works) */}
        <div className="flex items-center justify-between">
          {initialSlide > 0 ? (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Previous intro slide"
              className="tap-press flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/65 text-[#F5F8FF] hover:border-cyan-400/50"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : (
            <div className="h-11 w-11" />
          )}

          <button
            type="button"
            onClick={onSkipToHowItWorks}
            className="tap-press flex min-h-[44px] items-center gap-1 rounded-full border border-slate-700/80 bg-slate-900/60 px-4 text-xs font-semibold text-[#B7C7E2] hover:border-cyan-400/50 hover:text-white"
          >
            Skip
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Upper Visual (45-50%) */}
        <div className="my-4 h-56 w-full transition-opacity duration-300 sm:h-60">
          <SlideVisual index={initialSlide} />
        </div>

        {/* Copy + Dots + Primary CTA */}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F5F8FF] sm:text-[26px]">
            {slide.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#B7C7E2]">
            {slide.body}
          </p>

          {/* 4 Pagination Dots */}
          <div
            className="mt-5 flex items-center justify-center gap-2"
            role="tablist"
            aria-label="Onboarding slides"
          >
            {SLIDES.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                aria-label={`Slide ${idx + 1} of ${SLIDES.length}`}
                aria-selected={idx === initialSlide}
                onClick={() => moveSlide(idx)}
                className={`h-2.5 rounded-full transition-all duration-200 ${
                  idx === initialSlide
                    ? "w-7 bg-[#36D9F5]"
                    : "w-2.5 bg-slate-600 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="cta-gradient tap-press mt-5 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-bold text-white"
          >
            {slide.cta}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 3. Mandatory "How It Works" Page (Section 3.4) ---------------- */
interface InstructionsViewProps {
  isMandatoryFirstVisit: boolean;
  onBackToCarousel?: () => void;
  onAcknowledge: () => void;
  onCloseReopened?: () => void;
}

export function InstructionsPage({
  isMandatoryFirstVisit,
  onBackToCarousel,
  onAcknowledge,
  onCloseReopened,
}: InstructionsViewProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6">
      <div className="glass-card-strong flex w-full max-w-xl flex-col rounded-[30px] p-5 sm:p-7">
        {/* Top Row: Back arrow on first visit; Return when reopened; NO Skip button */}
        <div className="flex items-center justify-between gap-3">
          {isMandatoryFirstVisit && onBackToCarousel ? (
            <button
              type="button"
              onClick={onBackToCarousel}
              aria-label="Back to intro slides"
              className="tap-press flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/65 text-[#F5F8FF] hover:border-cyan-400/50"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="NeoRisk-XAI Logo"
                className="h-9 w-9 rounded-xl bg-white/95 object-contain p-1"
              />
              <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                Orientation Guide
              </span>
            </div>
          )}

          {!isMandatoryFirstVisit && onCloseReopened && (
            <button
              type="button"
              onClick={onCloseReopened}
              className="tap-press min-h-[40px] rounded-full border border-slate-700 bg-slate-900/80 px-4 text-xs font-semibold text-[#F5F8FF] hover:bg-slate-800"
            >
              Done
            </button>
          )}
        </div>

        <div className="mt-2 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F5F8FF] sm:text-3xl">
            How It Works
          </h1>
          <p className="mt-1 text-xs font-medium text-[#B7C7E2] sm:text-sm">
            Simple. Transparent. Research-focused.
          </p>
        </div>

        {/* 3 Numbered Cards (Section 3.4) */}
        <div className="mt-5 space-y-3">
          <div className="glass-card flex items-start gap-3.5 rounded-2xl p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-blue-500/20 text-[#36D9F5]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#F5F8FF]">
                1. Enter your name
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#B7C7E2]">
                Choose a display name for your greeting. No account is created.
              </p>
            </div>
          </div>

          <div className="glass-card flex items-start gap-3.5 rounded-2xl p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/20 text-[#36D9F5]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#F5F8FF]">
                2. Enter record details
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#B7C7E2]">
                Provide the available characteristics required by the research model.
              </p>
            </div>
          </div>

          <div className="glass-card flex items-start gap-3.5 rounded-2xl p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/20 text-[#9A78FF]">
              <BarChart2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#F5F8FF]">
                3. Explore the result
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#B7C7E2]">
                Review the model estimate, reliability information and explanations when
                available.
              </p>
            </div>
          </div>
        </div>

        {/* Required Research Notice + SHAP Causal Disclaimer */}
        <div className="glass-card mt-4 space-y-2 rounded-2xl border-amber-400/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-[#F5F8FF]">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F4C66D]" />
            <p>
              NeoRisk-XAI is an experimental research prototype using retrospective US
              data. It is not clinically validated, does not provide diagnosis or
              treatment advice, and must not be used to make patient-care decisions. Its
              performance has not been established for use in India.
            </p>
          </div>
          <p className="border-t border-amber-400/20 pt-2 text-[11px] text-[#B7C7E2]">
            SHAP explains how features influenced the model output. It does not
            establish cause and effect.
          </p>
        </div>

        {/* Sticky/Reachable Primary CTA — No Skip */}
        <button
          type="button"
          onClick={onAcknowledge}
          className="cta-gradient tap-press mt-5 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-bold text-white"
        >
          <Sparkles className="h-4 w-4" />
          {isMandatoryFirstVisit ? "Got it — Continue" : "Return to App"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* ---------------- 4. Name Entry Page (Section 3.5) ---------------- */
interface NameEntryProps {
  initialName?: string;
  onComplete: (name: string) => void;
}

export function NameEntryPage({ initialName = "", onComplete }: NameEntryProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = sanitizeDisplayName(name);
    if (!res.valid) {
      setError(res.error ?? "Invalid display name.");
      return;
    }
    if (res.cleaned.length < 2) {
      setError("Please enter your name (at least 2 characters) to continue.");
      return;
    }
    setError(null);
    setSubmitting(true);
    onComplete(res.cleaned);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md text-center">
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-cyan-400/25 blur-xl" />
          <div className="relative flex h-18 w-18 items-center justify-center rounded-full border border-cyan-300/40 bg-white/95 p-2 shadow-xl">
            <img
              src="/logo.png"
              alt="NeoRisk-XAI"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#F5F8FF]">
          NeoRisk-<span style={{ color: "var(--nr-cyan)" }}>XAI</span>
        </h1>
        <p className="mt-1 text-xs font-medium text-[#B7C7E2]">
          Neonatal Risk Prediction
        </p>

        <form
          onSubmit={handleSubmit}
          className="glass-card-strong mt-6 rounded-[28px] p-6 text-center"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-cyan-400/30 bg-blue-500/15 text-[#36D9F5]">
            <User className="h-5 w-5" />
          </div>

          <h2 className="mt-3 text-lg font-bold text-[#F5F8FF]">
            Enter Your Name
          </h2>
          <p className="mt-1 text-xs text-[#B7C7E2]">
            Let&apos;s start exploring the research tool.
          </p>

          <div className="relative mt-4">
            <User className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#8095B8]" />
            <input
              id="display-name-input"
              type="text"
              required
              minLength={2}
              maxLength={40}
              placeholder="Your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              aria-describedby="name-helper"
              className="min-h-[48px] w-full rounded-2xl border border-slate-700/90 bg-slate-950/75 py-2.5 pr-4 pl-11 text-base text-[#F5F8FF] placeholder-[#8095B8] focus:border-[#36D9F5] focus:outline-none"
            />
          </div>

          <p id="name-helper" className="mt-2 text-[11px] text-[#8095B8]">
            Required for your local greeting only. Never sent to the prediction API.
          </p>

          {error && (
            <p className="mt-2 text-xs font-medium text-[#FF788D]" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="cta-gradient tap-press mt-5 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-bold text-white disabled:opacity-60"
          >
            {submitting ? "Entering Workspace..." : "Start Predicting"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-2 opacity-75">
          <div className="flex items-center gap-2 text-[#36D9F5]">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-cyan-400/70" />
            <Activity className="h-4 w-4" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-cyan-400/70" />
          </div>
          <span className="text-[11px] font-medium text-[#8095B8]">
            Research Prototype · Retrospective US NCHS Cohort
          </span>
        </div>
      </div>
    </div>
  );
}
