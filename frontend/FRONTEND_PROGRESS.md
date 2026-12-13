# NeoRisk-XAI Frontend Progress Log

## Current Milestone
Completed mobile-oriented Apple HIG redesign aligned with the uploaded ChatGPT mobile mockup (`media_1797169165806_bbd6c9ce.jpg`) and `frontend/uiux.og`.

## Mobile & Apple UX Enhancements Implemented
- **Apple HIG Navigation (`AppShell.tsx`)**:
  - Persistent frosted-glass Bottom Tab Bar on mobile (`< lg`): `Home`, `Predict`, `Analytics`, `History`, `More`, with safe-area padding (`env(safe-area-inset-bottom)`), `48px` tap targets, and tactile press feedback.
  - iOS-style `"More"` bottom action sheet exposing `Explainability (Global SHAP)`, `Methodology`, `About & Limitations`, `How it works`, `Privacy notice`, and `Clear Local Name & History`.
  - Desktop (`lg+`) retains the collapsible sidebar.
- **Mobile Onboarding (`OnboardingFlow.tsx`)**:
  - Curved horizon splash screen with glowing circular logo orb.
  - 3-step stacked glass `"How It Works?"` instructions (no Skip button on first visit per `uiux.og`).
  - `"What should we call you?"` glass card with optional local name and ECG pulse divider.
- **Mobile Home (`OverviewView.tsx`)**:
  - Greeting header (`Hello, <Name> 👋`), Hero glass KPI card with glowing inline SVG curve (`Test PR-AUC 0.9011`), 2-column compact stat grid (`19,468` cohort, `0.8131` AUC-ROC), and 2x2 Quick Actions grid.
- **Mobile 3-Step Prediction Wizard (`PredictorView.tsx`)**:
  - `< lg` mobile screens use a 3-step flow (`1. Inputs → 2. Analysis → 3. Results`) matching Screens 6–7, with `16px` inputs (preventing iOS Safari zoom), `44px+` controls, dual `g` / `kg` birth weight readout, a 240° glowing open-arc SVG gauge, SHAP Key Insights card, and `View Detailed Report →`.
  - `lg+` desktop keeps the side-by-side workstation.
- **Mobile Analytics (`ResearchViews.tsx`)**:
  - Added Apple-style segmented pill bar (`All | Models | Subgroups | Figures`) and stacked mobile cards alongside desktop tables.

## Verification Results (Observed Post-Edit)
- `npx tsc --noEmit`: passed (exit code `0`).
- `npm run build`: passed (`/` static `20.8 kB`, `/api/predict` dynamic `123 B`).
- `test_api_parity.py` against `next start -H 127.0.0.1 -p 3199`:
  - `GET /api/predict` → HTTP `200` (`CatBoost`); `GET /` → HTTP `200`.
  - `POST /api/predict` vs `neorisk_xai.py` across 3 cases → `prob_diff=0.00e+00`, `raw_diff=0.00e+00`, `max_shap_diff=0.00e+00`.
  - Invalid input (`dbwt: 50`) → HTTP `400`.
