import type { FilterField } from "./FilterPanel.types";

/** Defaults de los textos del panel (genéricos, sin dominio). */
export const DEFAULT_FILTER_PANEL_LABELS = {
  heading: "Filtros",
  reset: "Limpiar filtros",
  close: "Cerrar filtros",
} as const;

export const DEFAULT_SELECT_EMPTY_LABEL = "Todos";
export const DEFAULT_CLEAR_SEARCH_LABEL = "Limpiar búsqueda";
export const DEFAULT_RATING_MAX = 5;

export function defaultRatingLabel(value: number): string {
  return `${value} estrella${value > 1 ? "s" : ""}`;
}

/** true si el campo tiene un valor distinto de "sin filtro". */
export function isFilterFieldActive(field: FilterField): boolean {
  switch (field.kind) {
    case "search":
      return field.value.trim() !== "";
    case "select":
      // Un select sin opción vacía siempre tiene valor: no cuenta como filtro activo.
      return field.emptyOptionLabel !== null && field.value !== "";
    case "multi-select":
      return field.value.length > 0;
    case "date-range":
    case "number-range":
      return field.from.value !== "" || field.to.value !== "";
    case "rating":
      return field.value > 0;
  }
}

export function hasAnyActiveFilter(fields: readonly FilterField[]): boolean {
  return fields.some(isFilterFieldActive);
}
