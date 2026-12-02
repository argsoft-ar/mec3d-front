import {
  MAX_PRODUCT_QUERY_LENGTH,
  MIN_PRODUCT_QUERY_LENGTH,
  type ProductListParams,
  type ProductSortBy,
} from "../interfaces";
import type { FilterState } from "../components/Filter/FilterPanel.types";

/** El panel usa "relevance" como orden por defecto; el backend lo llama "recientes". */
const SORT_BY_MAP: Record<FilterState["sortBy"], ProductSortBy> = {
  relevance: "recientes",
  price_asc: "price_asc",
  price_desc: "price_desc",
  rating: "rating",
  downloads: "downloads",
};

const MAX_RATING = 5;

/** Precio válido para el backend (≥0, 2 decimales) o undefined si el texto no lo es. */
function parsePrice(raw: string): number | undefined {
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value) || value < 0) return undefined;
  return Math.round(value * 100) / 100;
}

/**
 * Traduce el estado del FilterPanel (+ categoría de la URL) a la query de GET /productos.
 * Omite valores vacíos o inválidos para no provocar un 400, y ordena el rango de precios
 * si el usuario cargó mínimo > máximo.
 */
export function buildProductListParams(
  filters: FilterState,
  categoria?: string,
): ProductListParams {
  const params: ProductListParams = {};

  // Con menos de MIN_PRODUCT_QUERY_LENGTH caracteres no se filtra (el backend daría 400).
  const q = filters.search.trim().slice(0, MAX_PRODUCT_QUERY_LENGTH).trim();
  if (q.length >= MIN_PRODUCT_QUERY_LENGTH) params.q = q;

  const cat = categoria?.trim();
  if (cat) params.categoria = cat;

  let min = parsePrice(filters.priceMin);
  let max = parsePrice(filters.priceMax);
  if (min !== undefined && max !== undefined && min > max)
    [min, max] = [max, min];
  if (min !== undefined) params.precioMin = min;
  if (max !== undefined) params.precioMax = max;

  if (filters.rating > 0)
    params.ratingMin = Math.min(filters.rating, MAX_RATING);

  const sortBy = SORT_BY_MAP[filters.sortBy];
  if (sortBy !== "recientes") params.sortBy = sortBy;

  return params;
}

/** Clave estable de una query (orden de claves fijo) para resetear listas paginadas. */
export function productListParamsKey(params: ProductListParams): string {
  return JSON.stringify(
    Object.keys(params)
      .sort((a, b) => a.localeCompare(b))
      .map((k) => [k, params[k as keyof ProductListParams]]),
  );
}
