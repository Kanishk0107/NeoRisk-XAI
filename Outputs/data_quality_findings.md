# Data Quality and Exploratory Data Analysis (EDA) Findings

## 1. Executive Summary
* **Cohort Dataset Name:** NCHS Linked Birth-Infant Death Cohort 2023 (US-Resident Numerator)
* **Total Clean Sample Size:** 19,468 linked infant deaths
* **Target Outcome Variable:** `neonatal_death` (1 = Neonatal death 0–27 days; 0 = Postneonatal death 28–364 days)
* **Neonatal Share (Train):** 64.86% (10,102 neonatal vs 5,472 postneonatal in 15,574 training rows)

## 2. Key Data Quality Findings
* **Missingness:** Audited across all 6 allowlisted predictors (`dob_mm`, `sex`, `dbwt`, `combgest`, `dplural`, `restatus`). All modeled records show **0.00% missingness** after cleansing.
* **Class Balance (Pos:Neg Ratio):** **1.85 : 1** in the development partition.
* **Feature Association:** Gestational age (`combgest`) and birth weight (`dbwt`) exhibit Spearman r = **0.891** (expected biological coupling).

## 3. Comparative Feature Profiling by Outcome (Train)
* **Median Birth Weight:** Neonatal deaths = **710 g** vs Postneonatal deaths = **2,820 g**.
* **Median Gestational Age:** Neonatal deaths = **26.0 weeks** vs Postneonatal deaths = **38.0 weeks**.

## 4. Exported Artifacts Location
* `Outputs/Figures/feature_missingness.png`
* `Outputs/Figures/outcome_feature_distributions.png`
* `Outputs/Figures/feature_correlation.png`
