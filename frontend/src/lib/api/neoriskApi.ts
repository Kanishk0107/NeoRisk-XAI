import { PatientInput, PredictionResult } from "@/lib/neoriskModel";

export interface ModelStatusResponse {
  status: string;
  schema: {
    model_name: string;
    target_variable: string;
    target_description: string;
    decision_threshold: number;
    abstention_window: [number, number];
    baseline_neonatal_rate: number;
    test_metrics: {
      auc_roc: number;
      pr_auc: number;
      brier_score: number;
      log_loss: number;
    };
  };
  test_evaluation: {
    model: string;
    calibrated: boolean;
    selected_threshold: number;
    test_auc_roc: number;
    test_pr_auc: number;
    test_brier_score: number;
    test_log_loss: number;
  };
}

export class NeoRiskApiError extends Error {
  code: "service_unavailable" | "timeout" | "invalid_input" | "unexpected_response";

  constructor(
    code: NeoRiskApiError["code"],
    message: string
  ) {
    super(message);
    this.code = code;
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = 10000
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new NeoRiskApiError("timeout", "Inference service request timed out.");
    }
    throw new NeoRiskApiError(
      "service_unavailable",
      "Inference service is currently unreachable."
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export async function getModelStatus(): Promise<ModelStatusResponse> {
  const res = await fetchWithTimeout("/api/predict", { method: "GET" }, 6000);
  if (!res.ok) {
    throw new NeoRiskApiError(
      "service_unavailable",
      `Status check failed (HTTP ${res.status}).`
    );
  }
  const data = (await res.json()) as ModelStatusResponse;
  if (!data?.schema?.model_name) {
    throw new NeoRiskApiError(
      "unexpected_response",
      "Unexpected schema status payload."
    );
  }
  return data;
}

export async function estimateRisk(
  input: PatientInput
): Promise<PredictionResult> {
  // Explicitly construct only the 6 model schema fields — never send displayName or identifiers.
  const sanitizedPayload = {
    dob_mm: Number(input.dob_mm),
    sex: Number(input.sex),
    dbwt: Number(input.dbwt),
    combgest: Number(input.combgest),
    dplural: Number(input.dplural),
    restatus: Number(input.restatus),
  };

  const res = await fetchWithTimeout(
    "/api/predict",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sanitizedPayload),
    },
    10000
  );

  const data = await res.json().catch(() => null);
  if (res.status === 400) {
    throw new NeoRiskApiError(
      "invalid_input",
      data?.error || "Input validation failed."
    );
  }
  if (!res.ok) {
    throw new NeoRiskApiError(
      "service_unavailable",
      data?.error || `Prediction request failed (HTTP ${res.status}).`
    );
  }
  if (
    typeof data?.risk_probability !== "number" ||
    !Array.isArray(data?.local_explanations)
  ) {
    throw new NeoRiskApiError(
      "unexpected_response",
      "Unexpected prediction response format."
    );
  }
  return data as PredictionResult;
}
