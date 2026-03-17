/**
 * lib/api/client.ts
 *
 * Typed, isomorphic fetch wrapper for your external backend API.
 * Works in both Server Components (RSC) and Client Components.
 *
 * Auth strategy:
 *  - Token lives in an httpOnly cookie (set by your backend on login).
 *  - Server-side: we read the cookie via next/headers and forward as Bearer.
 *  - Client-side: the browser sends the cookie automatically (same-site).
 *  - Token NEVER touches client JS — immune to XSS token theft.
 */

import "server-only"; // Uncomment if this file should only run server-side
// Remove the line above if you need this client in Client Components too.
// For a client-side-safe version, remove the server cookie injection block.

import { type z } from "zod";

// ─── Result type ──────────────────────────────────────────────────────────────

export type ApiSuccess<T> = { ok: true; data: T; status: number };
export type ApiError = { ok: false; error: string; status: number };
export type ApiResult<T> = ApiSuccess<T> | ApiError;

// ─── Request options ─────────────────────────────────────────────────────────

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
};

// ─── Base URL ────────────────────────────────────────────────────────────────

const BASE_URL = process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:8000/api";

// ─── Core fetch ───────────────────────────────────────────────────────────────

async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<ApiResult<T>> {
  const { body, params, headers: extraHeaders, ...rest } = options;

  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
  }

  // Server-side: inject auth cookie as Bearer token
  let authHeader: Record<string, string> = {};
  if (typeof window === "undefined") {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    if (token) authHeader = { Authorization: `Bearer ${token}` };
  }

  try {
    const response = await fetch(url.toString(), {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...authHeader,
        ...extraHeaders,
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });

    if (!response.ok) {
      let error = `HTTP ${response.status}`;
      try {
        const errBody = (await response.json()) as { message?: string };
        if (errBody.message) error = errBody.message;
      } catch {
        error = response.statusText || error;
      }
      return { ok: false, error, status: response.status };
    }

    if (response.status === 204) {
      return { ok: true, data: undefined as T, status: 204 };
    }

    const data = (await response.json()) as T;
    return { ok: true, data, status: response.status };
  } catch (err) {
    const error = err instanceof Error ? err.message : "Network error";
    return { ok: false, error, status: 0 };
  }
}

// ─── Validated fetch (Zod schema) ────────────────────────────────────────────

export async function apiFetchValidated<TSchema extends z.ZodTypeAny>(
  path: string,
  schema: TSchema,
  options?: RequestOptions,
): Promise<ApiResult<z.infer<TSchema>>> {
  const result = await apiFetch<unknown>(path, options);
  if (!result.ok) return result;

  const parsed = schema.safeParse(result.data);
  if (!parsed.success) {
    return {
      ok: false,
      error: `Validation failed: ${parsed.error.message}`,
      status: result.status,
    };
  }
  return { ok: true, data: parsed.data as z.infer<TSchema>, status: result.status };
}

// ─── HTTP helpers ─────────────────────────────────────────────────────────────

export const apiGet = <T>(path: string, options?: RequestOptions): Promise<ApiResult<T>> =>
  apiFetch<T>(path, { ...options, method: "GET" });

export const apiPost = <T>(
  path: string,
  body: unknown,
  options?: RequestOptions,
): Promise<ApiResult<T>> => apiFetch<T>(path, { ...options, method: "POST", body });

export const apiPut = <T>(
  path: string,
  body: unknown,
  options?: RequestOptions,
): Promise<ApiResult<T>> => apiFetch<T>(path, { ...options, method: "PUT", body });

export const apiPatch = <T>(
  path: string,
  body: unknown,
  options?: RequestOptions,
): Promise<ApiResult<T>> => apiFetch<T>(path, { ...options, method: "PATCH", body });

export const apiDelete = <T>(
  path: string,
  options?: RequestOptions,
): Promise<ApiResult<T>> => apiFetch<T>(path, { ...options, method: "DELETE" });
