# NeoRisk-XAI

**NeoRisk-XAI** is an experimental research web application for retrospective neonatal mortality timing estimation (`0–27 days` vs. `28–364 days`) built on the 2023 US NCHS linked birth–infant death cohort using calibrated **CatBoost** and exact **TreeSHAP** explanations.

> **Research Notice:** NeoRisk-XAI is a non-clinical research prototype and is not a medical device. It does not provide diagnosis, treatment advice, or patient-care recommendations.

![Neonatal Risk Atlas overview](docs/screenshots/atlas-desktop.png)

## Using the atlas

The overview shows the birth weight and gestation distribution of 19,468 linked infant death records. Select an outcome window to inspect its distribution. **New estimate** opens a six-field worksheet. Review the inputs, calculate a probability, then inspect the signed local SHAP contributions. The research library includes held-out model evaluation, global feature attribution, cohort methods and study limitations.

Estimates stay in memory for the current tab. Refreshing clears history. An optional notebook display name is the only user preference saved by the redesigned workspace. Model inference receives six fields and runs in the Next.js API route using the checked-in model bundle. A local web deployment requires Node.js 22.13+ and npm. No external inference key or Python service is required.

## Repository Structure
- `frontend/` — Responsive Next.js (App Router) + TypeScript + Tailwind CSS web application, including `/api/predict` (Vercel-native CatBoost + Platt calibration + TreeSHAP inference), SEO endpoints (`/robots.txt`, `/sitemap.xml`, `/site.xml`, `/manifest.webmanifest`), and security headers.
- `NeoRisk_XAI.ipynb` — End-to-end NCHS cohort parsing, EDA, model comparison, calibration, and SHAP evaluation notebook.
- `neorisk_xai.py` — Python inference & TreeSHAP explainability module.
- `Outputs/` — Exported model artifacts, evaluation JSON reports, and high-resolution figures.

## Vercel Deployment
1. Import `Kanishk0107/NeoRisk-XAI` in Vercel.
2. Set **Root Directory** to `frontend`.
3. Optionally set `NEXT_PUBLIC_SITE_URL` to your production domain (defaults automatically to `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`).

## Local Development
```bash
cd frontend
npm ci
npm run dev
```

## Build and verification

Run these commands in `frontend`:

```bash
npm run build
npm run typecheck
npm run lint
npm start
```

With the production server running on port 3000, run `npx playwright install chromium` and `npm test` in another terminal. To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable. Set `TEST_URL` to test another local server. On Windows, use PowerShell environment variables, for example `$env:TEST_URL = "http://localhost:3000"`.

The UI retains the original model, preprocessing, calibration and thresholds. SHAP explains the raw model score in log-odds. The calibrated probability concerns the timing of death within this retrospective cohort. Estimating mortality among all live births would require a different study population.

See the [redesign report](REDESIGN_REPORT.md) for measurements, screenshots and verification scope.

## Developer Contact
- **Developer:** Kanishk Bhardwaj
- **Email:** [kanishkbhardwaj007@gmail.com](mailto:kanishkbhardwaj007@gmail.com)
- **GitHub:** [https://github.com/Kanishk0107](https://github.com/Kanishk0107)
