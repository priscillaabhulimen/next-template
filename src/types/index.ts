/**
 * types/index.ts — shared application types
 *
 * Keep this file lean. Domain-specific types should live next to the feature.
 * Use this only for cross-cutting concerns.
 */

// ─── Utility types ────────────────────────────────────────────────────────────

/** Make specific keys of T required (opposite of Partial for specific keys) */
export type RequireFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

/** Deeply make all properties optional */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/** A value that may be null or undefined */
export type Nullable<T> = T | null | undefined;

/** A record with string keys and unknown values — safer than `object` */
export type UnknownRecord = Record<string, unknown>;

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// ─── API ──────────────────────────────────────────────────────────────────────

/** Standard error shape returned by the backend */
export interface ApiErrorBody {
  message: string;
  code?: string;
  details?: UnknownRecord;
}

// ─── UI ───────────────────────────────────────────────────────────────────────

/** Standard async component state */
export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };

// ─── Domain types (shared across features) ────────────────────────────────────

/** Dashboard statistics returned by GET /stats */
export interface StatsData {
  totalUsers: number;
  activeToday: number;
  revenue: number;
}

export interface PageProps<
  TParams extends Record<string, string> = Record<string, string>,
  TSearchParams extends Record<string, string | string[] | undefined> = Record<
    string,
    string | string[] | undefined
  >,
> {
  params: Promise<TParams>;
  searchParams: Promise<TSearchParams>;
}
