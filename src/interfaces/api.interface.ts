export interface ApiError {
  message: string;
  status: number;
}

export interface ApiErrorDetail {
  path: string;
  message: string;
}

export interface ApiResponse<T> {
  message: string;
  data?: T;
}

export interface HealthResponse {
  status: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

/** Parámetros de paginación comunes (page 1-based). */
export interface PageParams {
  page?: number;
  limit?: number;
}

/** Elemento con identificador estable: permite deduplicar entre páginas. */
export interface Identifiable {
  id: string | number;
}

/** Trae una página (1-based) de una lista paginada en servidor. */
export type PageFetcher<T> = (
  page: number,
  limit: number,
  signal?: AbortSignal,
) => Promise<PaginatedResponse<T>>;

/** Valores admitidos en un query string; undefined/null/"" se omiten. */
export type QueryValue = string | number | boolean | null | undefined;
