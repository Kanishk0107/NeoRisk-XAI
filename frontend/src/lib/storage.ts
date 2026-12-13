import { PredictionResult } from "@/lib/neoriskModel";

export const SPLASH_SEEN_KEY = "neorisk_splash_seen_v1";
export const ONBOARDING_VERSION_KEY = "neorisk_onboarding_version_seen";
export const CURRENT_ONBOARDING_VERSION = "v1";
export const DISPLAY_NAME_KEY = "neorisk_display_name";

export type PageId =
  | "overview"
  | "predict"
  | "analytics"
  | "history"
  | "explainability"
  | "methodology"
  | "about"
  | "more";

// Session-only history entry (in-memory only — NEVER persisted to localStorage, NEVER stores patient identifiers)
export interface SessionHistoryEntry {
  id: string;
  timestamp: string;
  modelName: string;
  riskProbability: number;
  riskPercentage: number;
  needsHumanReview: boolean;
  result: PredictionResult;
}

const memoryFallback = new Map<string, string>();

function safeGet(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

function safeSet(key: string, value: string): void {
  memoryFallback.set(key, value);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Graceful fallback when storage is unavailable
  }
}

function safeRemove(key: string): void {
  memoryFallback.delete(key);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Graceful fallback
  }
}

export function getSplashSeen(): boolean {
  return safeGet(SPLASH_SEEN_KEY) === "true";
}

export function markSplashSeen(): void {
  safeSet(SPLASH_SEEN_KEY, "true");
}

export function getOnboardingComplete(): boolean {
  return safeGet(ONBOARDING_VERSION_KEY) === CURRENT_ONBOARDING_VERSION;
}

export function markOnboardingComplete(): void {
  safeSet(ONBOARDING_VERSION_KEY, CURRENT_ONBOARDING_VERSION);
}

export function sanitizeDisplayName(raw: string): {
  valid: boolean;
  cleaned: string;
  error?: string;
} {
  const trimmed = raw.trim();
  // Reject ASCII control characters
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
    return {
      valid: false,
      cleaned: "",
      error: "Display name cannot contain control characters.",
    };
  }
  if (trimmed.length > 40) {
    return {
      valid: false,
      cleaned: "",
      error: "Display name must be 40 characters or fewer.",
    };
  }
  return { valid: true, cleaned: trimmed };
}

export function getStoredDisplayName(): string {
  return safeGet(DISPLAY_NAME_KEY) ?? "";
}

export function setStoredDisplayName(name: string): void {
  const { valid, cleaned } = sanitizeDisplayName(name);
  if (!valid || !cleaned) {
    safeRemove(DISPLAY_NAME_KEY);
    return;
  }
  safeSet(DISPLAY_NAME_KEY, cleaned);
}
