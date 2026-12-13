"""
NeoRisk-XAI Web-Ready Inference and Explainability Engine.

Provides a clean, framework-agnostic Python interface (suitable for FastAPI,
Flask, Streamlit, or any backend service) to predict neonatal risk and compute
exact local SHAP explanations mapped back to original clinical features.
"""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from typing import Any

import joblib
import numpy as np
import pandas as pd
import shap


FEATURE_LABELS: dict[str, str] = {
    "dbwt": "Birth Weight (g)",
    "combgest": "Gestational Age (wks)",
    "dplural": "Plurality",
    "sex": "Infant Sex",
    "dob_mm": "Birth Month",
    "restatus": "Residency Status",
}

VALUE_LABELS: dict[str, dict[int, str]] = {
    "sex": {1: "Male", 2: "Female"},
    "dplural": {1: "Singleton", 2: "Twin", 3: "Triplet", 4: "Quadruplet+"},
    "restatus": {
        1: "US Resident",
        2: "Intrastate Non-Resident",
        3: "Interstate Non-Resident",
    },
}


@dataclass
class NeoRiskXAI:
    """Loaded model, calibrator, preprocessor, SHAP explainer, and schema."""

    model: Any
    calibrator: Any
    preprocessor: Any
    explainer: shap.TreeExplainer
    schema: dict[str, Any]

    @classmethod
    def from_dir(cls, artifacts_dir: str = "Outputs") -> "NeoRiskXAI":
        """Load all exported model and schema artifacts from ``artifacts_dir``."""
        model = joblib.load(os.path.join(artifacts_dir, "champion_model.joblib"))
        cal_path = os.path.join(artifacts_dir, "calibrator_pipeline.joblib")
        calibrator = joblib.load(cal_path) if os.path.exists(cal_path) else model
        preprocessor = joblib.load(
            os.path.join(artifacts_dir, "preprocessor_pipeline.joblib")
        )
        with open(
            os.path.join(artifacts_dir, "feature_schema.json"), "r", encoding="utf-8"
        ) as f:
            schema = json.load(f)
        explainer = shap.TreeExplainer(model)
        return cls(
            model=model,
            calibrator=calibrator,
            preprocessor=preprocessor,
            explainer=explainer,
            schema=schema,
        )

    @staticmethod
    def normalize_input(patient: dict[str, Any]) -> dict[str, int]:
        """Validate and normalize raw patient input fields for model inference."""
        sex_raw = patient.get("sex", 1)
        if isinstance(sex_raw, str):
            sex_map = {"M": 1, "MALE": 1, "1": 1, "F": 2, "FEMALE": 2, "2": 2}
            sex_val = sex_map.get(sex_raw.strip().upper())
            if sex_val is None:
                raise ValueError(f"Unsupported sex value: {sex_raw!r}")
        else:
            sex_val = int(sex_raw)
            if sex_val not in (1, 2):
                raise ValueError(f"sex must be 1 (Male) or 2 (Female), got {sex_val}")

        dob_mm = int(patient.get("dob_mm", 6))
        if not 1 <= dob_mm <= 12:
            raise ValueError(f"dob_mm must be between 1 and 12, got {dob_mm}")

        dbwt = int(round(float(patient["dbwt"])))
        if not 200 <= dbwt <= 8000:
            raise ValueError(f"dbwt must be between 200 and 8000 grams, got {dbwt}")

        combgest = int(round(float(patient["combgest"])))
        if not 17 <= combgest <= 47:
            raise ValueError(f"combgest must be between 17 and 47 weeks, got {combgest}")

        dplural = int(patient.get("dplural", 1))
        if not 1 <= dplural <= 4:
            raise ValueError(f"dplural must be between 1 and 4, got {dplural}")

        restatus = int(patient.get("restatus", 1))
        if restatus not in (1, 2, 3):
            raise ValueError(f"restatus must be 1, 2, or 3, got {restatus}")

        return {
            "dob_mm": dob_mm,
            "sex": sex_val,
            "dbwt": dbwt,
            "combgest": combgest,
            "dplural": dplural,
            "restatus": restatus,
        }

    def _risk_tier(self, prob: float) -> str:
        if prob >= 0.75:
            return "Critical"
        if prob >= 0.50:
            return "High"
        if prob >= 0.25:
            return "Moderate"
        return "Low"

    def predict_and_explain(self, patient: dict[str, Any]) -> dict[str, Any]:
        """Return calibrated risk prediction, abstention check, and local SHAP breakdown."""
        clean = self.normalize_input(patient)
        allowlist = self.schema["feature_allowlist"]
        input_df = pd.DataFrame([[clean[c] for c in allowlist]], columns=allowlist)

        X_proc = self.preprocessor.transform(input_df)
        prob = float(self.calibrator.predict_proba(X_proc)[0, 1])
        raw_prob = float(self.model.predict_proba(X_proc)[0, 1])

        threshold = float(self.schema["decision_threshold"])
        low_b, high_b = self.schema["abstention_window"]
        needs_review = bool(low_b <= prob <= high_b)

        # Compute exact local SHAP values for class 1 and aggregate one-hot columns
        sv_raw = self.explainer.shap_values(X_proc)
        if isinstance(sv_raw, list):
            sv = np.asarray(sv_raw[1])[0]
        else:
            sv_arr = np.asarray(sv_raw)
            sv = sv_arr[0, :, 1] if sv_arr.ndim == 3 else sv_arr[0]

        proc_names = self.schema["processed_features"]
        aggregated: dict[str, float] = {f: 0.0 for f in allowlist}
        for fname, val in zip(proc_names, sv):
            orig = next(
                (f for f in allowlist if fname == f or fname.startswith(f + "_")),
                fname,
            )
            aggregated[orig] = float(aggregated.get(orig, 0.0) + val)

        contributions = []
        for feat in allowlist:
            raw_val = clean[feat]
            display_val = VALUE_LABELS.get(feat, {}).get(raw_val, str(raw_val))
            if feat == "dbwt":
                display_val = f"{raw_val:,} g"
            elif feat == "combgest":
                display_val = f"{raw_val} wks"
            elif feat == "dob_mm":
                display_val = f"Month {raw_val}"

            shap_val = aggregated[feat]
            contributions.append(
                {
                    "feature": feat,
                    "label": FEATURE_LABELS.get(feat, feat),
                    "value": raw_val,
                    "display_value": display_val,
                    "shap_value": round(shap_val, 5),
                    "direction": "increases_risk" if shap_val >= 0 else "decreases_risk",
                }
            )

        contributions.sort(key=lambda item: abs(item["shap_value"]), reverse=True)

        return {
            "model_name": self.schema["model_name"],
            "input": clean,
            "risk_probability": round(prob, 5),
            "risk_percentage": round(prob * 100.0, 2),
            "uncalibrated_score": round(raw_prob, 5),
            "decision_threshold": round(threshold, 4),
            "predicted_class": int(prob >= threshold),
            "risk_label": (
                "High Neonatal Risk (0-27 Days)"
                if prob >= threshold
                else "Lower Neonatal Risk"
            ),
            "risk_tier": self._risk_tier(prob),
            "needs_human_review": needs_review,
            "abstention_window": [round(low_b, 4), round(high_b, 4)],
            "shap_base_value": round(float(self.schema["shap_base_value"]), 5),
            "local_explanations": contributions,
        }
