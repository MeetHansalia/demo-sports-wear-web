import type { ApiEnvelope } from "@/types/api";

export const API_BASE_URL =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

export const DEV_ADAPTER_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_DEV_ADAPTER !== "false";

export class ApiClientError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(
    message: string,
    status = 500,
    code = "API_ERROR",
    fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

const TOKEN_KEY = "wf_auth_token";
const CART_SESSION_KEY = "wf_cart_session";

type AdapterListener = (isPreview: boolean) => void;
const adapterListeners = new Set<AdapterListener>();
let lastKnownPreviewMode = false;

export function subscribePreviewMode(listener: AdapterListener): () => void {
  adapterListeners.add(listener);
  listener(lastKnownPreviewMode);
  return () => {
    adapterListeners.delete(listener);
  };
}

export function setPreviewModeActive(active: boolean) {
  if (lastKnownPreviewMode === active) return;
  lastKnownPreviewMode = active;
  adapterListeners.forEach((fn) => fn(active));
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage quota issues
  }
}

export function getCartSessionId(): string {
  if (typeof window === "undefined") return "ssr-session";
  try {
    let existing = window.localStorage.getItem(CART_SESSION_KEY);
    if (!existing) {
      existing =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `wf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(CART_SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return "guest-fallback-session";
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  timeoutMs?: number;
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>,
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiEnvelope<T>> {
  const { body, query, timeoutMs = 4500, headers, ...rest } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const reqHeaders = new Headers(headers);
  if (!(body instanceof FormData) && body !== undefined && !reqHeaders.has("Content-Type")) {
    reqHeaders.set("Content-Type", "application/json");
  }

  const token = getAuthToken();
  if (token && !reqHeaders.has("Authorization")) {
    reqHeaders.set("Authorization", `Bearer ${token}`);
  }
  if (typeof window !== "undefined" && !reqHeaders.has("X-Cart-Session")) {
    reqHeaders.set("X-Cart-Session", getCartSessionId());
  }

  try {
    const res = await fetch(buildUrl(path, query), {
      ...rest,
      headers: reqHeaders,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });

    const contentType = res.headers.get("content-type") || "";
    const json = contentType.includes("application/json")
      ? ((await res.json()) as ApiEnvelope<T> & { error?: { code?: string; message?: string; fields?: Record<string, string> } })
      : null;

    if (!res.ok) {
      throw new ApiClientError(
        json?.error?.message || json?.message || `Request failed (${res.status})`,
        res.status,
        json?.error?.code || "HTTP_ERROR",
        json?.error?.fields,
      );
    }

    setPreviewModeActive(false);

    if (json && typeof json === "object" && "data" in json) {
      return json;
    }

    return {
      success: true,
      data: (json as unknown as T),
    };
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    throw new ApiClientError(
      `Express API unreachable at ${API_BASE_URL}`,
      0,
      "BACKEND_UNREACHABLE",
    );
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Calls the Express REST API first.
 * Only when the backend is genuinely unreachable (HTTP status 0) AND
 * NEXT_PUBLIC_ENABLE_DEV_ADAPTER is not set to "false", invokes the clearly
 * separated temporary development adapter.
 */
export async function apiRequestWithAdapter<T>(
  path: string,
  options: RequestOptions,
  adapterFn: () => T | Promise<T>,
): Promise<ApiEnvelope<T>> {
  try {
    return await apiRequest<T>(path, options);
  } catch (err) {
    const isUnreachable =
      err instanceof ApiClientError && (err.code === "BACKEND_UNREACHABLE" || err.status === 0);

    if (isUnreachable && DEV_ADAPTER_ENABLED) {
      setPreviewModeActive(true);
      const data = await adapterFn();
      return {
        success: true,
        data,
        message: "Served via temporary local preview adapter (Express API offline).",
        __adapterMode: "preview",
      };
    }
    throw err;
  }
}
