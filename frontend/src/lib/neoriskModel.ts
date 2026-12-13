import modelBundleRaw from "@/data/model_bundle.json";

export interface PatientInput {
  dob_mm: number;
  sex: number | string; // 1/'M' or 2/'F'
  dbwt: number;
  combgest: number;
  dplural: number;
  restatus: number;
}

export interface LocalExplanation {
  feature: string;
  label: string;
  value: number;
  display_value: string;
  shap_value: number;
  direction: "increases_risk" | "decreases_risk";
}

export interface PredictionResult {
  model_name: string;
  input: {
    dob_mm: number;
    sex: number;
    dbwt: number;
    combgest: number;
    dplural: number;
    restatus: number;
  };
  risk_probability: number;
  risk_percentage: number;
  uncalibrated_score: number;
  decision_threshold: number;
  predicted_class: 0 | 1;
  risk_label: string;
  risk_tier: "Low" | "Moderate" | "High" | "Critical";
  needs_human_review: boolean;
  abstention_window: [number, number];
  shap_base_value: number;
  local_explanations: LocalExplanation[];
}

interface TreeSplit {
  f: number;
  b: number;
}

interface ObliviousTree {
  splits: TreeSplit[];
  leaves: number[];
  weights: number[];
}

interface CatBoostModelData {
  scale: number;
  bias: number;
  trees: ObliviousTree[];
}

interface CalibratorFold {
  cb: CatBoostModelData;
  a: number;
  b: number;
}

interface ModelBundle {
  schema: {
    model_name: string;
    target_variable: string;
    target_description: string;
    feature_allowlist: string[];
    processed_features: string[];
    decision_threshold: number;
    abstention_window: [number, number];
    baseline_neonatal_rate: number;
    shap_base_value: number;
    global_feature_importance: Record<string, number>;
    test_metrics: {
      auc_roc: number;
      pr_auc: number;
      brier_score: number;
      log_loss: number;
    };
    ui_controls: Record<string, unknown>;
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
  preprocessing: {
    numeric_features: string[];
    scaler_mean: number[];
    scaler_scale: number[];
    categorical_features: string[];
    ohe_categories: number[][];
  };
  champion_cb: CatBoostModelData;
  calibrator_folds: CalibratorFold[];
}

const bundle = modelBundleRaw as unknown as ModelBundle;

const FEATURE_LABELS: Record<string, string> = {
  dbwt: "Birth Weight (g)",
  combgest: "Gestational Age (wks)",
  dplural: "Plurality",
  sex: "Infant Sex",
  dob_mm: "Birth Month",
  restatus: "Residency Status",
};

const VALUE_LABELS: Record<string, Record<number, string>> = {
  sex: { 1: "Male", 2: "Female" },
  dplural: { 1: "Singleton", 2: "Twin", 3: "Triplet", 4: "Quadruplet+" },
  restatus: {
    1: "US Resident",
    2: "Intrastate Non-Resident",
    3: "Interstate Non-Resident",
  },
};

export function getModelBundle() {
  return bundle;
}

export function normalizePatientInput(patient: PatientInput) {
  let sexVal: number;
  if (typeof patient.sex === "string") {
    const s = patient.sex.trim().toUpperCase();
    if (s === "M" || s === "MALE" || s === "1") sexVal = 1;
    else if (s === "F" || s === "FEMALE" || s === "2") sexVal = 2;
    else throw new Error(`Unsupported sex value: ${patient.sex}`);
  } else {
    sexVal = Math.round(Number(patient.sex));
    if (sexVal !== 1 && sexVal !== 2) {
      throw new Error(`sex must be 1 (Male) or 2 (Female), got ${sexVal}`);
    }
  }

  const dob_mm = Math.round(Number(patient.dob_mm));
  if (!Number.isFinite(dob_mm) || dob_mm < 1 || dob_mm > 12) {
    throw new Error(`Birth month must be between 1 and 12, got ${patient.dob_mm}`);
  }

  const dbwt = Math.round(Number(patient.dbwt));
  if (!Number.isFinite(dbwt) || dbwt < 200 || dbwt > 8000) {
    throw new Error(`Birth weight must be between 200 and 8000 g, got ${patient.dbwt}`);
  }

  const combgest = Math.round(Number(patient.combgest));
  if (!Number.isFinite(combgest) || combgest < 17 || combgest > 47) {
    throw new Error(`Gestational age must be between 17 and 47 weeks, got ${patient.combgest}`);
  }

  const dplural = Math.round(Number(patient.dplural));
  if (!Number.isFinite(dplural) || dplural < 1 || dplural > 4) {
    throw new Error(`Plurality must be between 1 and 4, got ${patient.dplural}`);
  }

  const restatus = Math.round(Number(patient.restatus));
  if (restatus !== 1 && restatus !== 2 && restatus !== 3) {
    throw new Error(`Residency status must be 1, 2, or 3, got ${patient.restatus}`);
  }

  return { dob_mm, sex: sexVal, dbwt, combgest, dplural, restatus };
}

function preprocessFeatures(clean: ReturnType<typeof normalizePatientInput>): number[] {
  const { scaler_mean, scaler_scale, ohe_categories } = bundle.preprocessing;
  const vec: number[] = [
    (clean.dbwt - scaler_mean[0]) / scaler_scale[0],
    (clean.combgest - scaler_mean[1]) / scaler_scale[1],
  ];

  const catVals = [clean.dob_mm, clean.sex, clean.dplural, clean.restatus];
  for (let i = 0; i < ohe_categories.length; i++) {
    const cats = ohe_categories[i];
    const v = catVals[i];
    for (let j = 0; j < cats.length; j++) {
      vec.push(cats[j] === v ? 1.0 : 0.0);
    }
  }
  return vec;
}

function evalCatBoostMargin(cb: CatBoostModelData, x: number[]): number {
  let margin = cb.bias;
  for (let t = 0; t < cb.trees.length; t++) {
    const tree = cb.trees[t];
    let leafIdx = 0;
    for (let bit = 0; bit < tree.splits.length; bit++) {
      const sp = tree.splits[bit];
      if (x[sp.f] > sp.b) {
        leafIdx |= 1 << bit;
      }
    }
    margin += tree.leaves[leafIdx];
  }
  return cb.scale * margin;
}

function sigmoid(z: number): number {
  return 1.0 / (1.0 + Math.exp(-z));
}

interface PathEntry {
  d: number;
  z: number;
  o: number;
  w: number;
}

function extendPath(
  path: PathEntry[],
  udepth: number,
  zeroFrac: number,
  oneFrac: number,
  featIdx: number
): PathEntry[] {
  const p = path.map((e) => ({ ...e }));
  p.push({
    d: featIdx,
    z: zeroFrac,
    o: oneFrac,
    w: udepth === 0 ? 1.0 : 0.0,
  });
  for (let i = udepth - 1; i >= 0; i--) {
    p[i + 1].w += (oneFrac * p[i].w * (i + 1)) / (udepth + 1);
    p[i].w = (zeroFrac * p[i].w * (udepth - i)) / (udepth + 1);
  }
  return p;
}

function unwindPath(path: PathEntry[], udepth: number, i: number): PathEntry[] {
  const p = path.map((e) => ({ ...e }));
  const n = p[i].o;
  const m = p[i].z;
  let nextOne = p[udepth].w;
  for (let j = udepth - 1; j >= 0; j--) {
    if (n !== 0) {
      const tmp = p[j].w;
      p[j].w = (nextOne * (udepth + 1)) / ((j + 1) * n);
      nextOne = tmp - (p[j].w * m * (udepth - j)) / (udepth + 1);
    } else {
      p[j].w = (p[j].w * (udepth + 1)) / (m * (udepth - j));
    }
  }
  for (let j = i; j < udepth; j++) {
    p[j].d = p[j + 1].d;
    p[j].z = p[j + 1].z;
    p[j].o = p[j + 1].o;
  }
  p.pop();
  return p;
}

function unwoundSum(path: PathEntry[], udepth: number, i: number): number {
  const n = path[i].o;
  const m = path[i].z;
  let total = 0.0;
  if (n !== 0) {
    let next1 = path[udepth].w;
    for (let j = udepth - 1; j >= 0; j--) {
      const tmp = (next1 * (udepth + 1)) / ((j + 1) * n);
      total += tmp;
      next1 = path[j].w - (tmp * m * (udepth - j)) / (udepth + 1);
    }
  } else {
    for (let j = udepth - 1; j >= 0; j--) {
      total += (path[j].w * (udepth + 1)) / (m * (udepth - j));
    }
  }
  return total;
}

function computeTreeShapOblivious(tree: ObliviousTree, x: number[], phiOut: number[]) {
  const splits = tree.splits;
  const leaves = tree.leaves;
  const weights = tree.weights;
  const D = splits.length;
  const numLeaves = 1 << D;
  const nodeWeight = new Float64Array(2 * numLeaves);

  for (let j = 0; j < numLeaves; j++) {
    nodeWeight[numLeaves + j] = weights[j];
  }
  for (let n = numLeaves - 1; n >= 1; n--) {
    nodeWeight[n] = nodeWeight[2 * n] + nodeWeight[2 * n + 1];
  }

  function recurse(
    node: number,
    depth: number,
    udepth: number,
    path: PathEntry[],
    zeroFrac: number,
    oneFrac: number,
    parentFeat: number
  ) {
    const newPath = extendPath(path, udepth, zeroFrac, oneFrac, parentFeat);
    if (node >= numLeaves) {
      const leafVal = leaves[node - numLeaves];
      for (let i = 1; i <= udepth; i++) {
        const w = unwoundSum(newPath, udepth, i);
        const f = newPath[i].d;
        phiOut[f] += w * (newPath[i].o - newPath[i].z) * leafVal;
      }
      return;
    }

    const sp = splits[D - 1 - depth];
    const f = sp.f;
    const goRight = x[f] > sp.b;
    const hot = goRight ? 2 * node + 1 : 2 * node;
    const cold = goRight ? 2 * node : 2 * node + 1;
    const wNode = nodeWeight[node];
    const wHot = nodeWeight[hot];
    const wCold = nodeWeight[cold];

    let inIdx = -1;
    for (let idx = 1; idx <= udepth; idx++) {
      if (newPath[idx].d === f) {
        inIdx = idx;
        break;
      }
    }

    if (inIdx !== -1) {
      const iz = newPath[inIdx].z;
      const io = newPath[inIdx].o;
      const pUnwound = unwindPath(newPath, udepth, inIdx);
      if (wHot > 0) recurse(hot, depth + 1, udepth, pUnwound, (iz * wHot) / wNode, io, f);
      if (wCold > 0) recurse(cold, depth + 1, udepth, pUnwound, (iz * wCold) / wNode, 0.0, f);
    } else {
      if (wHot > 0) recurse(hot, depth + 1, udepth + 1, newPath, wHot / wNode, 1.0, f);
      if (wCold > 0) recurse(cold, depth + 1, udepth + 1, newPath, wCold / wNode, 0.0, f);
    }
  }

  recurse(1, 0, 0, [], 1.0, 1.0, -1);
}

function getRiskTier(prob: number): PredictionResult["risk_tier"] {
  if (prob >= 0.75) return "Critical";
  if (prob >= 0.5) return "High";
  if (prob >= 0.25) return "Moderate";
  return "Low";
}

export function predictAndExplain(patient: PatientInput): PredictionResult {
  const clean = normalizePatientInput(patient);
  const xProc = preprocessFeatures(clean);

  // 1. Champion raw score (CatBoost)
  const rawMargin = evalCatBoostMargin(bundle.champion_cb, xProc);
  const rawProb = sigmoid(rawMargin);

  // 2. 5-fold Platt-calibrated probability
  let calSum = 0.0;
  for (const fold of bundle.calibrator_folds) {
    const foldMargin = evalCatBoostMargin(fold.cb, xProc);
    const pCal = 1.0 / (1.0 + Math.exp(fold.a * foldMargin + fold.b));
    calSum += pCal;
  }
  const prob = calSum / bundle.calibrator_folds.length;

  // 3. Exact TreeSHAP across all champion oblivious trees
  const shapVec = new Array<number>(xProc.length).fill(0.0);
  for (const tree of bundle.champion_cb.trees) {
    computeTreeShapOblivious(tree, xProc, shapVec);
  }

  // Aggregate one-hot SHAP attributions back to the 6 original clinical features
  const allowlist = bundle.schema.feature_allowlist;
  const procNames = bundle.schema.processed_features;
  const aggregated: Record<string, number> = {};
  for (const f of allowlist) aggregated[f] = 0.0;

  for (let i = 0; i < procNames.length; i++) {
    const fname = procNames[i];
    const orig =
      allowlist.find((f) => fname === f || fname.startsWith(`${f}_`)) ?? fname;
    aggregated[orig] = (aggregated[orig] ?? 0.0) + shapVec[i];
  }

  const contributions: LocalExplanation[] = allowlist.map((feat) => {
    const rawVal = clean[feat as keyof typeof clean];
    let displayVal = VALUE_LABELS[feat]?.[rawVal] ?? String(rawVal);
    if (feat === "dbwt") displayVal = `${rawVal.toLocaleString("en-US")} g`;
    else if (feat === "combgest") displayVal = `${rawVal} wks`;
    else if (feat === "dob_mm") displayVal = `Month ${rawVal}`;

    const shapVal = aggregated[feat] ?? 0.0;
    return {
      feature: feat,
      label: FEATURE_LABELS[feat] ?? feat,
      value: rawVal,
      display_value: displayVal,
      shap_value: Number(shapVal.toFixed(5)),
      direction: shapVal >= 0 ? "increases_risk" : "decreases_risk",
    };
  });

  contributions.sort((a, b) => Math.abs(b.shap_value) - Math.abs(a.shap_value));

  const threshold = bundle.schema.decision_threshold;
  const [lowB, highB] = bundle.schema.abstention_window;
  const needsReview = prob >= lowB && prob <= highB;

  return {
    model_name: bundle.schema.model_name,
    input: clean,
    risk_probability: Number(prob.toFixed(5)),
    risk_percentage: Number((prob * 100.0).toFixed(2)),
    uncalibrated_score: Number(rawProb.toFixed(5)),
    decision_threshold: Number(threshold.toFixed(4)),
    predicted_class: prob >= threshold ? 1 : 0,
    risk_label:
      prob >= threshold ? "High Neonatal Risk (0-27 Days)" : "Lower Neonatal Risk",
    risk_tier: getRiskTier(prob),
    needs_human_review: needsReview,
    abstention_window: [Number(lowB.toFixed(4)), Number(highB.toFixed(4))],
    shap_base_value: Number(bundle.schema.shap_base_value.toFixed(5)),
    local_explanations: contributions,
  };
}
