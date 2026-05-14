/**
 * lib/api.ts
 * Centralized API client — thin wrapper around fetch that:
 *  - Prefixes all calls with the backend base URL (env var)
 *  - Injects the Authorization: Bearer <token> header from localStorage
 *  - Throws typed ApiError objects so callers can pattern-match on status codes
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ── Error class ───────────────────────────────────────────────────────────────
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public detail?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ── Token helpers (localStorage only runs client-side) ────────────────────────
export const tokenStorage = {
  get: (): string | null =>
    typeof window !== "undefined" ? localStorage.getItem("mc_token") : null,

  set: (token: string): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem("mc_token", token);
    // Also write a cookie so Next.js Edge middleware can read it
    // SameSite=Lax is safe for same-origin SPAs; use Secure on HTTPS
    document.cookie = `mc_token=${token}; path=/; SameSite=Lax; max-age=86400`;
  },

  clear: (): void => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("mc_token");
    document.cookie = "mc_token=; path=/; max-age=0";
  },
};

// ── Core fetch wrapper ────────────────────────────────────────────────────────
async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = tokenStorage.get();

  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Don't set Content-Type for FormData — browser must set the boundary
  if (!(init.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (!res.ok) {
    let detail: unknown;
    try {
      detail = await res.json();
    } catch {
      detail = await res.text();
    }
    throw new ApiError(
      res.status,
      (detail as { detail?: string })?.detail ?? res.statusText,
      detail,
    );
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: {
    id: string;
    name: string;
    email: string;
    created_at: string;
  };
}

export const authApi = {
  register: (body: { name: string; email: string; password: string }) =>
    apiFetch<TokenResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    apiFetch<TokenResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

// ── Assessments ───────────────────────────────────────────────────────────────
export interface AssessmentResult {
  emotion: string;
  risk_level: string;
  suggested_action: string;
  saved_to_history: boolean;
  assessed_at: string;
}

export const assessmentApi = {
  /**
   * Send audio blob to the voice assessment endpoint with the JWT Bearer token.
   * Uses FormData so the Content-Type multipart boundary is set automatically.
   */
  analyseVoice: (audioBlob: Blob, filename = "recording.wav") => {
    const form = new FormData();
    form.append("file", audioBlob, filename);

    return apiFetch<AssessmentResult>("/api/assessments/voice", {
      method: "POST",
      body: form,
    });
  },
};

// ── Check-ins ─────────────────────────────────────────────────────────────────
export interface CheckinPayload {
  emoji: string;
  label: string;
  timestamp?: string; // ISO 8601
}

export interface CheckinResponse {
  id: string;
  emoji: string;
  label: string;
  timestamp: string;
}

export const checkinApi = {
  saveDaily: (body: CheckinPayload) =>
    apiFetch<CheckinResponse>("/api/checkins/daily", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

// ── User ──────────────────────────────────────────────────────────────────────
export interface UserHistory {
  user_id: string;
  checkins: CheckinResponse[];
  assessments: AssessmentResult[];
}

export interface LatestVoice {
  emotion: string;
  risk_level: string;
  suggested_action: string;
  assessed_at: string;
}

export interface LatestSurvey {
  total_score: number;
  risk_level: string;
  suggested_action: string;
  assessed_at: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  latest_voice: LatestVoice | null;
  latest_survey: LatestSurvey | null;
}

export const userApi = {
  getHistory: (limit = 50) =>
    apiFetch<UserHistory>(`/api/user/history?limit=${limit}`),

  getProfile: () =>
    apiFetch<UserProfile>("/api/user/profile"),
};

// ── Survey ────────────────────────────────────────────────────────────────────
export interface SurveyPayload {
  q1_sleep: 0 | 1 | 2 | 3;
  q2_anxiety: 0 | 1 | 2 | 3;
  q3_mood: 0 | 1 | 2 | 3;
  q4_energy: 0 | 1 | 2 | 3;
  q5_focus: 0 | 1 | 2 | 3;
}

export interface SurveyResult {
  total_score: number;
  risk_level: string;
  suggested_action: string;
  saved_to_history: boolean;
  assessed_at: string;
}

export const surveyApi = {
  submit: (body: SurveyPayload) =>
    apiFetch<SurveyResult>("/api/assessments/survey", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
