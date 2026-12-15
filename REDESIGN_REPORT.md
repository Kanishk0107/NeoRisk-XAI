# NeoRisk-XAI 2.0 redesign report

## Study scope

The starting revision was `a514859` on main. The repository and the deployed app describe a retrospective timing classifier for 2023 US linked birth–infant death records. The redesign follows that verified research question. It distinguishes neonatal timing (0–27 days) from postneonatal timing (28–364 days) among recorded deaths.

## Original experience

Desktop and mobile Chromium captures of the deployed site are included below. The first visit presented timed onboarding before the workbench. The overview gave greater prominence to evaluation metrics than to the question the model answered. Gradient surfaces, compact text, repeated rounded panels and different desktop and mobile navigation made it difficult to scan the library. Mobile users reached several research views through More. View selection was in React state and did not support browser Back. The production build succeeded. The existing lint command opened an interactive setup prompt and there was no automated test script.

| Original desktop | Redesigned desktop |
| --- | --- |
| ![Original overview](docs/screenshots/before-desktop.png) | ![Atlas overview](docs/screenshots/atlas-desktop.png) |

[Original mobile](docs/screenshots/before-mobile.png) · [Redesigned mobile](docs/screenshots/atlas-mobile.png) · [Mobile navigation](docs/screenshots/navigation.png)

## Design and implementation

The overview opens directly to a cohort plate. Self-hosted Instrument Serif sets the study headings and Barlow sets the working interface. Forest ink, a pale paper background and fine rules distinguish the workspace from the figures. Changing the outcome window briefly reveals the new distribution. Reduced-motion preferences suppress the transition.

The figure groups the repository’s clean cohort CSV into 200 g birth-weight bins by completed gestational week and outcome. It includes 19,468 paired records within the model bounds. Each ridge represents one week from 17 to 47. Heights use a common square-root count scale for all three selections. The figure displays cohort counts. Predictions run only after the user reviews a six-field record and submits it.

Eight workspace views share the new navigation and typography. The desktop rail collapses, and a native dialog makes the full navigation available on small screens. The form retains validation, review, API errors, calibrated results, the abstention window, local explanations and raw JSON. The research library retains the original evaluation metrics, subgroup tables, figures and global SHAP values. Preferences retain local naming, privacy information and the orientation guide. Research panels load on demand. Bookmarkable hash navigation supports Back and Forward without leaving the session.

[Worksheet](docs/screenshots/predict.png) · [Result and local SHAP](docs/screenshots/result.png) · [Global attribution](docs/screenshots/explainability.png) · [Evaluation](docs/screenshots/analytics.png) · [Methods](docs/screenshots/methodology.png) · [Limitations](docs/screenshots/about.png) · [Preferences](docs/screenshots/more.png)

## Skills and tools

Installed globally for Codex and verified with the Skills CLI: find-skills, frontend-design, gsap-core, copywriting, agent-browser and vercel-react-best-practices. Reviewed skill guidance for visual direction, study-specific claims, motion, browser checks and deferred React loading. The shipped motion uses CSS and SVG. Playwright drives repeatable interaction and viewport tests. Cloud runtime and desktop guidance informed environment setup and visual inspection.

## Verification

| Check | Result |
| --- | --- |
| Production build, TypeScript, ESLint | Passed |
| Application bundle | Homepage route 12.9 kB, down from 26.1 kB. First-load JS 116 kB, down from 129 kB |
| Prediction parity | Four synthetic inputs on the original and final production APIs produced identical complete JSON objects, including probability, class, abstention flag and all six feature contributions |
| Browser coverage | Chromium workflow suite and separate Firefox and WebKit runs through calculation |
| Responsive coverage | All eight views at 320, 360, 375, 390, 414, 430, 768, 1024, 1440 and 1920 px passed the document-width assertion |
| Accessibility | Axe WCAG A/AA checks passed across all eight primary views. Dialogs use native modal behavior. Manual screen-reader certification was outside the measured scope |
| Functional checks | Real inference, invalid entry, simulated service failure and retry, local explanation JSON, history inspection, research filters, figure preview, keyboard Escape, mobile navigation and notebook preference |
| Mobile Lighthouse, local production homepage | Performance 96, accessibility 100, best practices 100, SEO 100. LCP 0.9 s, CLS 0.004, total blocking time 220 ms |
| Dependency audit | npm audit reported zero known vulnerabilities after updating the transitive PostCSS version with a compatible override |

Lighthouse measurements represent one simulated mobile lab run. Field INP requires real-user traffic. The accessibility scan does not establish full WCAG conformance. The original trained artifacts, model bundle, preprocessing, inference route and decision policy were preserved. The website remains a non-clinical demonstration, with no external validation implied.

The changes were prepared on `redesign/neorisk-xai-v2`. The Cloud workspace became read-only after the initial production build. Final fixes, measurements and Git delivery were completed from a writable recovery checkout.

## Splash screen and motion update

A brief atlas introduction now appears on the first visit in each tab session. Enter atlas and Escape both dismiss it. Preferences & help includes a replay control. Three traced ridges form the new atlas mark, shared by the splash, sidebar, favicon, Apple touch icon and installable app icons.

Switching cohort windows reveals the gestational-week ridges in order. A calculated estimate draws the probability arc and reveals the local SHAP bars. Reduced-motion settings show the graphics in their final positions and shorten the introduction.

[Desktop splash](docs/screenshots/splash-desktop.png) · [Mobile splash](docs/screenshots/splash-mobile.png)
