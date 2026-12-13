"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Code2,
  Edit3,
  Loader2,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { estimateRisk, NeoRiskApiError } from "@/lib/api/neoriskApi";
import { PatientInput, PredictionResult } from "@/lib/neoriskModel";
import { PageId } from "@/lib/storage";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DEFAULT_FORM: PatientInput = {
  dbwt: 2800,
  combgest: 37,
  sex: 1,
  dplural: 1,
  dob_mm: 6,
  restatus: 1,
};

interface PredictorViewProps {
  inspectedResult?: PredictionResult | null;
  onClearInspected?: () => void;
  onRecordEstimate: (result: PredictionResult) => void;
  onNavigate: (page: PageId) => void;
}

type WizardStep = "details" | "review" | "result";

export default function PredictorView({
  inspectedResult,
  onClearInspected,
  onRecordEstimate,
  onNavigate,
}: PredictorViewProps) {
  const modelNameLabel = "CatBoost";
  const targetDescription =
    "Probability of neonatal mortality (0-27 days) vs postneonatal mortality (28-364 days) among linked infant deaths";
  const [step, setStep] = useState<WizardStep>(
    inspectedResult ? "result" : "details"
  );
  const [form, setForm] = useState<PatientInput>(DEFAULT_FORM);
  const [dbwtText, setDbwtText] = useState<string>(String(DEFAULT_FORM.dbwt));
  const [gestText, setGestText] = useState<string>(String(DEFAULT_FORM.combgest));
  const [touched, setTouched] = useState<{ dbwt?: boolean; combgest?: boolean }>({});
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(
    inspectedResult ?? null
  );
  const [showJson, setShowJson] = useState(false);

  useEffect(() => {
    if (inspectedResult) {
      setResult(inspectedResult);
      setStep("result");
    }
  }, [inspectedResult]);

  // Inline validation matching actual schema bounds (200-8000 g, 17-47 wks)
  const dbwtNum = Number(dbwtText);
  const dbwtValid =
    dbwtText.trim() !== "" &&
    Number.isFinite(dbwtNum) &&
    dbwtNum >= 200 &&
    dbwtNum <= 8000;
  const dbwtError =
    touched.dbwt && !dbwtValid
      ? "Enter a valid birth weight between 200 and 8,000 grams."
      : null;

  const gestNum = Number(gestText);
  const gestValid =
    gestText.trim() !== "" &&
    Number.isFinite(gestNum) &&
    gestNum >= 17 &&
    gestNum <= 47;
  const gestError =
    touched.combgest && !gestValid
      ? "Enter a valid gestational age between 17 and 47 weeks."
      : null;

  const isFormValid = dbwtValid && gestValid;

  const completedCount =
    (dbwtValid ? 1 : 0) +
    (gestValid ? 1 : 0) +
    (form.sex ? 1 : 0) +
    (form.dplural ? 1 : 0) +
    (form.dob_mm ? 1 : 0) +
    (form.restatus ? 1 : 0);

  const handleContinueToReview = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ dbwt: true, combgest: true });
    if (!isFormValid) return;

    setForm((prev) => ({
      ...prev,
      dbwt: Math.round(dbwtNum),
      combgest: Math.round(gestNum),
    }));
    setApiError(null);
    setStep("review");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitEstimate = async () => {
    if (loading) return;
    setLoading(true);
    setApiError(null);
    onClearInspected?.();

    const payload: PatientInput = {
      ...form,
      dbwt: Math.round(dbwtNum),
      combgest: Math.round(gestNum),
    };

    try {
      const res = await estimateRisk(payload);
      setResult(res);
      onRecordEstimate(res);
      setStep("result");
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof NeoRiskApiError) {
        setApiError(err.message);
      } else {
        setApiError("Unable to reach the research inference service.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = () => {
    setForm(DEFAULT_FORM);
    setDbwtText(String(DEFAULT_FORM.dbwt));
    setGestText(String(DEFAULT_FORM.combgest));
    setTouched({});
    setApiError(null);
    setResult(null);
    onClearInspected?.();
    setStep("details");
    setConfirmClearOpen(false);
  };

  const maxAbsShap = useMemo(() => {
    if (!result || result.local_explanations.length === 0) return 1;
    return Math.max(
      0.05,
      ...result.local_explanations.map((item) => Math.abs(item.shap_value))
    );
  }, [result]);

  // Neutral scientific 240° SVG ring (NO clinical green reassurance)
  const radius = 68;
  const fullCirc = 2 * Math.PI * radius;
  const arcLength = fullCirc * (240 / 360);
  const probFrac = result ? Math.min(1, Math.max(0, result.risk_probability)) : 0;
  const filledArc = arcLength * probFrac;

  const sexLabel = Number(form.sex) === 1 ? "Male (M)" : "Female (F)";
  const pluralityLabel =
    form.dplural === 1
      ? "Singleton"
      : form.dplural === 2
      ? "Twin"
      : form.dplural === 3
      ? "Triplet"
      : "Quadruplet+";
  const restatusLabel =
    form.restatus === 1
      ? "US Resident"
      : form.restatus === 2
      ? "Intrastate Non-Resident"
      : "Interstate Non-Resident";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Header + 3-Step Indicator (Section 6.2) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (step === "review") setStep("details");
              else if (step === "result") setStep("details");
              else onNavigate("overview");
            }}
            aria-label="Go back"
            className="tap-press flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/70 text-[#F5F8FF] hover:border-cyan-400/50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h2 className="text-lg font-extrabold text-[#F5F8FF] sm:text-xl">
              New Prediction
            </h2>
            <p className="text-xs text-[#8095B8]">
              Schema-validated at-birth variables ({completedCount}/6 ready)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmClearOpen(true)}
          className="tap-press flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/60 px-3.5 text-xs font-semibold text-[#B7C7E2] hover:border-cyan-400/40 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear form
        </button>
      </div>

      {/* Stepper Pill */}
      <div className="glass-card grid grid-cols-3 gap-1 rounded-full p-1 text-center text-xs font-bold">
        {[
          { id: "details", label: "1. Record Details" },
          { id: "review", label: "2. Review" },
          { id: "result", label: "3. Result" },
        ].map((st) => {
          const active = step === st.id;
          return (
            <div
              key={st.id}
              className={`flex min-h-[38px] items-center justify-center rounded-full px-2 transition ${
                active
                  ? "bg-gradient-to-r from-[#168BFF] to-[#36D9F5] text-white shadow-sm"
                  : "text-[#8095B8]"
              }`}
            >
              {st.label}
            </div>
          );
        })}
      </div>

      {/* ---------------- STEP 1: RECORD DETAILS ---------------- */}
      {step === "details" && (
        <form onSubmit={handleContinueToReview} className="space-y-4">
          <div className="glass-card rounded-[26px] p-5 sm:p-6">
            <h3 className="text-base font-bold text-[#F5F8FF]">Record Details</h3>
            <p className="mt-1 text-xs text-[#B7C7E2]">
              Enter the delivery-room characteristics required by the{" "}
              {modelNameLabel} research model. All 6 schema fields are
              required.
            </p>

            {/* Group 1: Infant Anthropometrics & Gestation */}
            <div className="mt-5 space-y-4">
              {/* Birth Weight */}
              <div className="rounded-2xl border border-slate-800/90 bg-slate-950/55 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="input-dbwt"
                    className="flex items-center gap-2 text-sm font-bold text-[#F5F8FF]"
                  >
                    <Scale className="h-4 w-4 text-[#36D9F5]" />
                    Birth Weight (grams) <span className="text-[#36D9F5]">*</span>
                  </label>
                  <span className="font-mono text-xs font-semibold text-[#B7C7E2]">
                    {dbwtValid
                      ? `${Math.round(dbwtNum).toLocaleString()} g (${(dbwtNum / 1000).toFixed(2)} kg)`
                      : "200 – 8,000 g"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#8095B8]">
                  Recorded newborn weight at delivery. Allowed range: 200 to 8,000 grams.
                </p>

                <input
                  id="slider-dbwt"
                  name="slider-dbwt"
                  type="range"
                  min={200}
                  max={6000}
                  step={10}
                  aria-label="Birth weight slider"
                  value={dbwtValid ? Math.min(6000, Math.max(200, dbwtNum)) : 2800}
                  onChange={(e) => {
                    setDbwtText(e.target.value);
                    setTouched((t) => ({ ...t, dbwt: true }));
                  }}
                  className="ios-slider mt-3 w-full"
                />

                <div className="mt-3 flex items-center gap-2">
                  <input
                    id="input-dbwt"
                    type="number"
                    inputMode="numeric"
                    min={200}
                    max={8000}
                    required
                    value={dbwtText}
                    onBlur={() => setTouched((t) => ({ ...t, dbwt: true }))}
                    onChange={(e) => setDbwtText(e.target.value)}
                    className={`min-h-[46px] w-36 rounded-xl border bg-slate-950/85 px-3 text-base font-semibold text-[#F5F8FF] focus:outline-none ${
                      dbwtError
                        ? "border-[#FF788D]"
                        : "border-slate-700 focus:border-[#36D9F5]"
                    }`}
                  />
                  <span className="text-xs font-medium text-[#B7C7E2]">grams</span>
                </div>
                {dbwtError && (
                  <p className="mt-1.5 text-xs font-medium text-[#FF788D]" role="alert">
                    {dbwtError}
                  </p>
                )}
              </div>

              {/* Gestational Age */}
              <div className="rounded-2xl border border-slate-800/90 bg-slate-950/55 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="input-combgest"
                    className="flex items-center gap-2 text-sm font-bold text-[#F5F8FF]"
                  >
                    <Calendar className="h-4 w-4 text-[#36D9F5]" />
                    Gestational Age (weeks) <span className="text-[#36D9F5]">*</span>
                  </label>
                  <span className="font-mono text-xs font-semibold text-[#B7C7E2]">
                    {gestValid ? `${Math.round(gestNum)} weeks` : "17 – 47 weeks"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#8095B8]">
                  Combined obstetric/clinical estimate in completed weeks (17 to 47).
                </p>

                <input
                  id="slider-combgest"
                  name="slider-combgest"
                  type="range"
                  min={17}
                  max={47}
                  step={1}
                  aria-label="Gestational age slider"
                  value={gestValid ? Math.min(47, Math.max(17, gestNum)) : 37}
                  onChange={(e) => {
                    setGestText(e.target.value);
                    setTouched((t) => ({ ...t, combgest: true }));
                  }}
                  className="ios-slider mt-3 w-full"
                />

                <div className="mt-3 flex items-center gap-2">
                  <input
                    id="input-combgest"
                    type="number"
                    inputMode="numeric"
                    min={17}
                    max={47}
                    required
                    value={gestText}
                    onBlur={() => setTouched((t) => ({ ...t, combgest: true }))}
                    onChange={(e) => setGestText(e.target.value)}
                    className={`min-h-[46px] w-36 rounded-xl border bg-slate-950/85 px-3 text-base font-semibold text-[#F5F8FF] focus:outline-none ${
                      gestError
                        ? "border-[#FF788D]"
                        : "border-slate-700 focus:border-[#36D9F5]"
                    }`}
                  />
                  <span className="text-xs font-medium text-[#B7C7E2]">weeks</span>
                </div>
                {gestError && (
                  <p className="mt-1.5 text-xs font-medium text-[#FF788D]" role="alert">
                    {gestError}
                  </p>
                )}
              </div>

              {/* Group 2: Birth & Maternal Demographics (1 col phone, 2 col comfortable width) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800/90 bg-slate-950/55 p-4">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-[#F5F8FF]">
                    <User className="h-4 w-4 text-[#36D9F5]" />
                    Infant Sex <span className="text-[#36D9F5]">*</span>
                  </span>
                  <p className="mt-0.5 text-[11px] text-[#8095B8]">
                    Assigned sex at birth (M / F)
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {[
                      { val: 1, label: "Male (M)" },
                      { val: 2, label: "Female (F)" },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, sex: opt.val }))}
                        className={`tap-press min-h-[44px] rounded-xl border text-xs font-bold transition ${
                          Number(form.sex) === opt.val
                            ? "border-[#36D9F5] bg-cyan-500/20 text-[#F5F8FF]"
                            : "border-slate-700 bg-slate-950/70 text-[#B7C7E2]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-800/90 bg-slate-950/55 p-4">
                  <label
                    htmlFor="input-dplural"
                    className="flex items-center gap-1.5 text-sm font-bold text-[#F5F8FF]"
                  >
                    <Users className="h-4 w-4 text-[#36D9F5]" />
                    Plurality <span className="text-[#36D9F5]">*</span>
                  </label>
                  <p className="mt-0.5 text-[11px] text-[#8095B8]">
                    Single vs. multiple gestation
                  </p>
                  <select
                    id="input-dplural"
                    value={form.dplural}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        dplural: Number(e.target.value),
                      }))
                    }
                    className="mt-3 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950/85 px-3 text-base text-[#F5F8FF] focus:border-[#36D9F5] focus:outline-none sm:text-sm"
                  >
                    <option value={1}>1 — Singleton</option>
                    <option value={2}>2 — Twin</option>
                    <option value={3}>3 — Triplet</option>
                    <option value={4}>4 — Quadruplet+</option>
                  </select>
                </div>

                <div className="rounded-2xl border border-slate-800/90 bg-slate-950/55 p-4">
                  <label
                    htmlFor="input-dob-mm"
                    className="text-sm font-bold text-[#F5F8FF]"
                  >
                    Birth Month <span className="text-[#36D9F5]">*</span>
                  </label>
                  <p className="mt-0.5 text-[11px] text-[#8095B8]">
                    Calendar month of birth (1–12)
                  </p>
                  <select
                    id="input-dob-mm"
                    value={form.dob_mm}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        dob_mm: Number(e.target.value),
                      }))
                    }
                    className="mt-3 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950/85 px-3 text-base text-[#F5F8FF] focus:border-[#36D9F5] focus:outline-none sm:text-sm"
                  >
                    {MONTHS.map((m, idx) => (
                      <option key={m} value={idx + 1}>
                        {idx + 1} — {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-2xl border border-slate-800/90 bg-slate-950/55 p-4">
                  <label
                    htmlFor="input-restatus"
                    className="text-sm font-bold text-[#F5F8FF]"
                  >
                    Residency Status <span className="text-[#36D9F5]">*</span>
                  </label>
                  <p className="mt-0.5 text-[11px] text-[#8095B8]">
                    US NCHS maternal residency classification
                  </p>
                  <select
                    id="input-restatus"
                    value={form.restatus}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        restatus: Number(e.target.value),
                      }))
                    }
                    className="mt-3 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950/85 px-3 text-base text-[#F5F8FF] focus:border-[#36D9F5] focus:outline-none sm:text-sm"
                  >
                    <option value={1}>1 — US Resident</option>
                    <option value={2}>2 — Intrastate Non-Resident</option>
                    <option value={3}>3 — Interstate Non-Resident</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="cta-gradient tap-press flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-bold text-white"
          >
            Review details
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      )}

      {/* ---------------- STEP 2: REVIEW STEP (Section 6.5 & 6.6) ---------------- */}
      {step === "review" && (
        <div className="space-y-4">
          <div className="glass-card-strong rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-[#F5F8FF]">
                  Review Entered Characteristics
                </h3>
                <p className="text-xs text-[#B7C7E2]">
                  Confirm all 6 fields before sending to the research inference endpoint.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep("details")}
                className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-700 px-3.5 text-xs font-semibold text-[#36D9F5] hover:border-cyan-400/40"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-800/90 rounded-2xl border border-slate-800 bg-slate-950/55 px-4 text-sm">
              <div className="flex justify-between py-3">
                <span className="text-[#8095B8]">Birth Weight (grams)</span>
                <strong className="font-mono text-[#F5F8FF]">
                  {Math.round(dbwtNum).toLocaleString()} g
                </strong>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-[#8095B8]">Gestational Age (weeks)</span>
                <strong className="font-mono text-[#F5F8FF]">
                  {Math.round(gestNum)} weeks
                </strong>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-[#8095B8]">Infant Sex</span>
                <strong className="text-[#F5F8FF]">{sexLabel}</strong>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-[#8095B8]">Plurality</span>
                <strong className="text-[#F5F8FF]">{pluralityLabel}</strong>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-[#8095B8]">Birth Month</span>
                <strong className="text-[#F5F8FF]">
                  {form.dob_mm} — {MONTHS[form.dob_mm - 1]}
                </strong>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-[#8095B8]">Residency Status</span>
                <strong className="text-[#F5F8FF]">{restatusLabel}</strong>
              </div>
            </div>

            {/* Privacy & Research Note (Section 6.6) */}
            <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-xs leading-relaxed text-[#B7C7E2]">
              Do not enter names, addresses, phone numbers, hospital IDs or other
              direct identifiers. Inputs are sent to the configured research inference
              service to generate an estimate. Individual inputs are not saved by the
              frontend by default.
            </div>

            {apiError && (
              <div
                className="mt-4 rounded-2xl border border-rose-400/40 bg-rose-500/15 p-3.5 text-xs font-medium text-[#FF788D]"
                role="alert"
              >
                {apiError}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                disabled={loading}
                onClick={() => setStep("details")}
                className="min-h-[48px] flex-1 rounded-full border border-slate-700 bg-slate-900/70 px-5 text-sm font-semibold text-[#B7C7E2] hover:text-white disabled:opacity-50"
              >
                Back to edit
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleSubmitEstimate()}
                className="cta-gradient tap-press flex min-h-[50px] flex-[1.6] items-center justify-center gap-2 rounded-full px-6 text-sm font-bold text-white disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Estimating...
                  </>
                ) : (
                  <>
                    Estimate Research Risk
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- STEP 3: RESULT SCREEN (Section 7) ---------------- */}
      {step === "result" && result && (
        <div className="space-y-5">
          {/* Main Result Card (Section 7.1 — Neutral scientific copy, NO green safety reassurance) */}
          <div className="glass-card-strong rounded-[28px] p-6 text-center">
            <div className="text-xs font-bold tracking-wide text-[#36D9F5] uppercase">
              Model estimate
            </div>

            <div className="relative mx-auto mt-3 flex h-44 w-44 items-center justify-center">
              <svg className="h-44 w-44" viewBox="0 0 176 176">
                <defs>
                  <linearGradient id="nrRingGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#36D9F5" />
                    <stop offset="55%" stopColor="#168BFF" />
                    <stop offset="100%" stopColor="#9A78FF" />
                  </linearGradient>
                </defs>
                <g transform="rotate(150 88 88)">
                  <circle
                    cx="88"
                    cy="88"
                    r={radius}
                    fill="none"
                    stroke="rgba(183, 199, 226, 0.16)"
                    strokeWidth="13"
                    strokeLinecap="round"
                    strokeDasharray={`${arcLength} ${fullCirc}`}
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r={radius}
                    fill="none"
                    stroke="url(#nrRingGrad)"
                    strokeWidth="13"
                    strokeLinecap="round"
                    strokeDasharray={`${filledArc} ${fullCirc}`}
                    className="transition-all duration-500"
                  />
                </g>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
                <span className="text-3xl font-black text-[#F5F8FF] tabular-nums">
                  {(result.risk_probability * 100).toFixed(2)}%
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-[#8095B8]">
                  p = {result.risk_probability.toFixed(5)}
                </span>
              </div>
            </div>

            <h3 className="text-base font-bold text-[#F5F8FF] sm:text-lg">
              Estimated probability for the defined research outcome
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#B7C7E2]">
              {targetDescription}. Model: {result.model_name} (5-fold
              Platt calibrated; uncalibrated score: {result.uncalibrated_score.toFixed(5)}
              ; threshold: {result.decision_threshold.toFixed(2)}).
            </p>

            <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-[#B7C7E2]">
              This is a model output, not a diagnosis or prediction of an individual
              clinical outcome.
            </div>
          </div>

          {/* Reliability / Abstention Panel (Section 7.2) */}
          <div
            className={`glass-card rounded-[24px] p-5 ${
              result.needs_human_review
                ? "border-amber-400/45 bg-amber-500/12"
                : "border-blue-400/30"
            }`}
          >
            <h4 className="flex items-center gap-2 text-sm font-bold text-[#F5F8FF]">
              {result.needs_human_review ? (
                <AlertTriangle className="h-4 w-4 text-[#F4C66D]" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[#36D9F5]" />
              )}
              Reliability &amp; Validation Signals
            </h4>

            <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950/55 p-3">
                <div className="text-[#8095B8]">Input Validation</div>
                <div className="mt-0.5 font-bold text-[#F5F8FF]">
                  All 6 schema fields valid
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/55 p-3">
                <div className="text-[#8095B8]">Calibration</div>
                <div className="mt-0.5 font-bold text-[#F5F8FF]">
                  5-Fold Platt Sigmoid
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/55 p-3">
                <div className="text-[#8095B8]">
                  Abstention ({(result.abstention_window[0] * 100).toFixed(0)}%–
                  {(result.abstention_window[1] * 100).toFixed(0)}%)
                </div>
                <div
                  className="mt-0.5 font-bold"
                  style={{
                    color: result.needs_human_review
                      ? "var(--nr-amber)"
                      : "var(--nr-cyan)",
                  }}
                >
                  {result.needs_human_review
                    ? "Abstention Flagged"
                    : "Outside Abstention Zone"}
                </div>
              </div>
            </div>

            {result.needs_human_review && (
              <p className="mt-3 text-xs leading-relaxed text-[#F5F8FF]">
                <strong>Abstention Reason:</strong> The probability falls inside the{" "}
                {(result.abstention_window[0] * 100).toFixed(0)}%–
                {(result.abstention_window[1] * 100).toFixed(0)}% borderline uncertainty
                band around the {result.decision_threshold.toFixed(2)} threshold. Treat
                this estimate as inconclusive.
              </p>
            )}
          </div>

          {/* Key Insights — Actual SHAP Contributors (Section 7.3) */}
          <div className="glass-card-strong rounded-[26px] p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h4 className="text-base font-bold text-[#F5F8FF]">
                  Key Insights (Local SHAP)
                </h4>
                <p className="text-xs text-[#8095B8]">
                  Exact TreeSHAP attributions in log-odds units (base{" "}
                  {result.shap_base_value.toFixed(4)})
                </p>
              </div>
              <span className="rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-1 text-[11px] font-bold text-[#36D9F5]">
                SHAP
              </span>
            </div>

            {result.local_explanations.length === 0 ? (
              <p className="text-xs text-[#B7C7E2]">
                An explanation could not be generated for this estimate. The model
                result is shown separately.
              </p>
            ) : (
              <div className="space-y-3">
                {result.local_explanations.map((item) => {
                  const pct = Math.min(
                    100,
                    (Math.abs(item.shap_value) / maxAbsShap) * 100
                  );
                  const pushesHigher = item.shap_value >= 0;
                  return (
                    <div
                      key={item.feature}
                      className="rounded-2xl border border-slate-800/90 bg-slate-950/55 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-bold text-[#F5F8FF]">
                            {item.label}
                          </span>
                          <span className="ml-2 text-[#B7C7E2]">
                            {item.display_value}
                          </span>
                        </div>
                        <span
                          className="font-mono font-bold"
                          style={{
                            color: pushesHigher
                              ? "var(--nr-violet)"
                              : "var(--nr-cyan)",
                          }}
                        >
                          {pushesHigher ? "+" : ""}
                          {item.shap_value.toFixed(4)} log-odds
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-[#8095B8]">
                        <span>
                          {pushesHigher
                            ? "Pushes model output higher"
                            : "Pushes model output lower"}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.max(4, pct)}%`,
                            background: pushesHigher
                              ? "linear-gradient(90deg, #168BFF, #9A78FF)"
                              : "linear-gradient(90deg, #36D9F5, #168BFF)",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-[11px] text-[#B7C7E2]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#36D9F5]" />
              <span>
                SHAP explains how features influenced the model output. It represents
                statistical association—not cause and effect or clinical guidance.
              </span>
            </div>

            <div className="mt-3 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setShowJson((v) => !v)}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#36D9F5]"
              >
                <Code2 className="h-4 w-4" />
                {showJson ? "Hide" : "Inspect"} Raw API JSON
              </button>
              {showJson && (
                <pre className="mt-2 max-h-64 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-3 text-[11px] text-cyan-100">
                  {JSON.stringify(result, null, 2)}
                </pre>
              )}
            </div>
          </div>

          {/* Result Actions (Section 7.4) */}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => setStep("details")}
              className="min-h-[48px] flex-1 rounded-full border border-slate-700 bg-slate-900/75 px-5 text-xs font-bold text-[#F5F8FF]"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => onNavigate("explainability")}
              className="cta-gradient tap-press flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-full px-5 text-xs font-bold text-white"
            >
              <Sparkles className="h-4 w-4" />
              View Detailed Report
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="min-h-[48px] flex-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-5 text-xs font-bold text-[#36D9F5]"
            >
              New Prediction
            </button>
          </div>
        </div>
      )}

      {/* Clear Form Confirmation Dialog (Section 6.4) */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setConfirmClearOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="glass-card-strong w-full max-w-sm rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#F5F8FF]">
                Reset form inputs?
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setConfirmClearOpen(false)}
                className="rounded-full p-1 text-[#8095B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#B7C7E2]">
              This resets all 6 inputs to their default values and returns to Record
              Details.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="min-h-[44px] flex-1 rounded-full border border-slate-700 text-xs font-semibold text-[#B7C7E2]"
              >
                Keep inputs
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="cta-gradient min-h-[44px] flex-1 rounded-full text-xs font-bold text-white"
              >
                Reset Form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
