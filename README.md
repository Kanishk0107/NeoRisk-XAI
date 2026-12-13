# NeoRisk-XAI

**NeoRisk-XAI** is an experimental research web application for retrospective neonatal mortality timing estimation (`0–27 days` vs. `28–364 days`) built on the 2023 US NCHS linked birth–infant death cohort using calibrated **CatBoost** and exact **TreeSHAP** explanations.

> **Research Notice:** NeoRisk-XAI is a non-clinical research prototype and is not a medical device. It does not provide diagnosis, treatment advice, or patient-care recommendations.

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
npm install
npm run dev
```

## Developer Contact
- **Developer:** Kanishk Bhardwaj
- **Email:** [kanishkbhardwaj007@gmail.com](mailto:kanishkbhardwaj007@gmail.com)
- **GitHub:** [https://github.com/Kanishk0107](https://github.com/Kanishk0107)
