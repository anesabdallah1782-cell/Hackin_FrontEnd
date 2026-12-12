import type {
  AttendeeList,
  EventCreate,
  EventDetail,
  EventRead,
  LeaderboardResponse,
  Page,
  Suggestion,
  SuggestionStatus,
  TokenPair,
  User,
  VerifyAttendanceResult,
  Wilaya,
} from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");
const API = `${API_URL}/api/v1`;

const ACCESS_KEY = "hackin.access_token";
const REFRESH_KEY = "hackin.refresh_token";

/** Error with the backend's `{"error": {"code", "message", "details"}}` fields. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const tokens = {
  get access() {
    return typeof window === "undefined" ? null : localStorage.getItem(ACCESS_KEY);
  },
  get refresh() {
    return typeof window === "undefined" ? null : localStorage.getItem(REFRESH_KEY);
  },
  save(pair: TokenPair) {
    localStorage.setItem(ACCESS_KEY, pair.access_token);
    localStorage.setItem(REFRESH_KEY, pair.refresh_token);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

async function toApiError(res: Response): Promise<ApiError> {
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    /* not JSON */
  }
  const err = (body as { error?: { code: string; message: string; details?: unknown } } | null)?.error;
  if (err) return new ApiError(res.status, err.code, err.message, err.details);
  // FastAPI request validation: {"detail": [{"loc": [...], "msg": "..."}]}
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (Array.isArray(detail) && detail.length) {
    const first = detail[0] as { loc?: (string | number)[]; msg?: string };
    const field = first.loc?.filter((p) => p !== "body").join(".");
    const msg = (first.msg ?? "Invalid value").replace(/^Value error, /, "");
    return new ApiError(res.status, "validation_error", field ? `${field}: ${msg}` : msg, detail);
  }
  return new ApiError(res.status, "http_error", `Request failed (${res.status})`);
}

let refreshing: Promise<boolean> | null = null;

async function refreshTokens(): Promise<boolean> {
  const refresh = tokens.refresh;
  if (!refresh) return false;
  refreshing ??= fetch(`${API}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }),
  })
    .then(async (res) => {
      if (!res.ok) {
        tokens.clear();
        return false;
      }
      tokens.save((await res.json()) as TokenPair);
      return true;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

type Query = Record<string, string | number | boolean | null | undefined>;

interface RequestOptions {
  method?: string;
  query?: Query;
  json?: unknown;
  form?: FormData;
  auth?: boolean; // send the bearer token if we have one (default true)
}

export async function request<T>(path: string, opts: RequestOptions = {}, retried = false): Promise<T> {
  const url = new URL(`${API}${path}`);
  for (const [k, v] of Object.entries(opts.query ?? {})) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }
  const headers: Record<string, string> = {};
  const access = opts.auth === false ? null : tokens.access;
  if (access) headers.Authorization = `Bearer ${access}`;
  let body: BodyInit | undefined;
  if (opts.json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.json);
  } else if (opts.form) {
    body = opts.form;
  }

  let res: Response;
  try {
    res = await fetch(url, { method: opts.method ?? "GET", headers, body });
  } catch {
    throw new ApiError(0, "network_error", "Cannot reach the server. Is the backend running?");
  }
  if (res.status === 401 && access && !retried && (await refreshTokens())) {
    return request<T>(path, opts, true);
  }
  if (!res.ok) throw await toApiError(res);
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export function mediaUrl(path: string): string {
  return path.startsWith("http") ? path : `${API_URL}${path}`;
}

export const api = {
  login: (email: string, password: string) =>
    request<TokenPair>("/auth/login", { method: "POST", json: { email, password }, auth: false }),
  register: (data: { full_name: string; email: string; password: string; phone: string | null; wilaya: string }) =>
    request<User>("/auth/register", { method: "POST", json: data, auth: false }),
  me: () => request<User>("/users/me"),

  wilayas: () => request<Wilaya[]>("/meta/wilayas", { auth: false }),

  events: (query: Query) => request<Page<EventRead>>("/events", { query }),
  event: (id: string) => request<EventDetail>(`/events/${id}`),
  createEvent: (data: EventCreate) => request<EventRead>("/events", { method: "POST", json: data }),
  registerForEvent: (id: string) => request<unknown>(`/events/${id}/register`, { method: "POST" }),
  cancelRegistration: (id: string) => request<unknown>(`/events/${id}/cancel-registration`, { method: "POST" }),
  attendees: (id: string) => request<AttendeeList>(`/events/${id}/attendees`),
  verifyAttendance: (id: string, userIds: string[]) =>
    request<VerifyAttendanceResult>(`/events/${id}/verify-attendance`, { method: "POST", json: { user_ids: userIds } }),

  leaderboard: (query: Query) => request<LeaderboardResponse>("/leaderboard", { query, auth: false }),

  createSuggestion: (image: File, location: string) => {
    const form = new FormData();
    form.append("image", image);
    form.append("location", location);
    return request<Suggestion>("/suggestions", { method: "POST", form });
  },
  suggestions: (query: { q?: string; status?: SuggestionStatus | ""; limit?: number; offset?: number }) =>
    request<Page<Suggestion>>("/suggestions", { query }),
  addressSuggestion: (id: string, eventId: string) =>
    request<Suggestion>(`/suggestions/${id}/address`, { method: "POST", json: { event_id: eventId } }),
};
