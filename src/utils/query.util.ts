import type { QueryValue } from "../interfaces";

/**
 * Arma "?a=1&b=x" a partir de un objeto; omite undefined, null, NaN y strings vacíos
 * (trimmed). Devuelve "" si no queda ningún parámetro.
 */
export function buildQueryString(
  params: Readonly<Record<string, QueryValue>> = {},
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (typeof value === "number" && !Number.isFinite(value)) continue;
    const text = typeof value === "string" ? value.trim() : String(value);
    if (text) query.set(key, text);
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}
