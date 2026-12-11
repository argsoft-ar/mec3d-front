import type { SelectOption } from "../../types";

/**
 * Disposición del panel:
 * - `"bar"`: barra horizontal en el flujo del documento (p. ej. arriba de una tabla).
 *   Los campos se acomodan en filas y se apilan en pantallas chicas.
 * - `"panel"`: igual que `bar` en desktop, pero en mobile se convierte en un drawer
 *   lateral controlado por `isOpen` / `onClose`.
 */
export type FilterPanelLayout = "bar" | "panel";

/** Propiedades comunes a todos los campos de filtro. */
interface FilterFieldBase {
  /** Identificador estable: key de React y base del `name`/`id` de los inputs. */
  id: string;
  /** Etiqueta visible del campo (o del grupo, en rangos). */
  label: string;
}

/** Búsqueda de texto libre (controlada). */
export interface SearchFilterField extends FilterFieldBase {
  kind: "search";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Muestra un botón para vaciar el campo cuando tiene texto. Default: false. */
  clearable?: boolean;
  /** Nombre accesible del botón de limpiar. Default: "Limpiar búsqueda". */
  clearLabel?: string;
  maxLength?: number;
}

/** Select simple (controlado). `value: ""` representa "sin filtro". */
export interface SelectFilterField extends FilterFieldBase {
  kind: "select";
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  /**
   * Texto de la opción vacía (`value: ""`). Default: "Todos".
   * `null` omite la opción vacía (filtro obligatorio, p. ej. un orden).
   */
  emptyOptionLabel?: string | null;
}

/**
 * Selección múltiple con buscador (desplegable). `value: []` representa "sin filtro".
 * @example { kind: "multi-select", id: "provincias", label: "Provincias", options, value, onChange }
 */
export interface MultiSelectFilterField extends FilterFieldBase {
  kind: "multi-select";
  value: string[];
  options: SelectOption[];
  onChange: (value: string[]) => void;
  /** Tope de opciones seleccionables. */
  maxSelected?: number;
  /** Las opciones se están cargando. */
  loading?: boolean;
  disabled?: boolean;
  /** Texto del disparador sin selección. */
  placeholder?: string;
  /** Placeholder del buscador interno. */
  searchPlaceholder?: string;
  /** Texto cuando no hay opciones. */
  emptyMessage?: string;
}

/** Un extremo de un rango (desde / hasta). */
export interface FilterRangeBound {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/**
 * Rango de fechas `YYYY-MM-DD`. Cada extremo restringe al otro (`max` de "desde" =
 * "hasta" y `min` de "hasta" = "desde"). `error` se muestra bajo el extremo "hasta".
 */
export interface DateRangeFilterField extends Omit<FilterFieldBase, "label"> {
  kind: "date-range";
  /** Etiqueta del grupo. Si se omite, solo se muestran las de cada extremo. */
  label?: string;
  from: FilterRangeBound;
  to: FilterRangeBound;
  error?: string;
}

/** Rango numérico (los valores se manejan como texto del input). */
export interface NumberRangeFilterField extends Omit<FilterFieldBase, "label"> {
  kind: "number-range";
  /** Etiqueta del grupo. Si se omite, solo se muestran las de cada extremo. */
  label?: string;
  from: FilterRangeBound;
  to: FilterRangeBound;
  /** Mínimo admitido por ambos extremos. */
  min?: number;
  /** Máximo admitido por ambos extremos. */
  max?: number;
  step?: number | "any";
  error?: string;
}

/** Calificación con estrellas: clickear la estrella activa vuelve a 0. */
export interface RatingFilterField extends FilterFieldBase {
  kind: "rating";
  /** 0 = sin filtro. */
  value: number;
  onChange: (value: number) => void;
  /** Cantidad de estrellas. Default: 5. */
  max?: number;
  /** Nombre accesible de cada estrella. Default: "N estrella(s)". */
  getOptionLabel?: (value: number) => string;
}

/** Definición declarativa de un campo del panel (unión discriminada por `kind`). */
export type FilterField =
  | SearchFilterField
  | SelectFilterField
  | MultiSelectFilterField
  | DateRangeFilterField
  | NumberRangeFilterField
  | RatingFilterField;

export type FilterFieldKind = FilterField["kind"];

/** Textos de la UI del panel (todos con default genérico). */
export interface FilterPanelLabels {
  /** Título del drawer y `aria-label` del contenedor. Default: "Filtros". */
  heading?: string;
  /** Texto del botón de reset. Default: "Limpiar filtros". */
  reset?: string;
  /** Nombre accesible del botón de cerrar el drawer. Default: "Cerrar filtros". */
  close?: string;
}

interface FilterPanelBaseProps {
  /** Campos a renderizar, en orden. */
  fields: readonly FilterField[];
  /** Si se define, se muestra el botón de reset. */
  onReset?: () => void;
  /**
   * Habilita el botón de reset. Si se omite se deriva de `fields`
   * (algún valor no vacío; los selects sin opción vacía no cuentan).
   */
  hasActiveFilters?: boolean;
  labels?: FilterPanelLabels;
  className?: string;
}

interface FilterPanelBarProps extends FilterPanelBaseProps {
  layout?: "bar";
  isOpen?: never;
  onClose?: never;
}

interface FilterPanelDrawerProps extends FilterPanelBaseProps {
  layout: "panel";
  /** Estado del drawer en mobile. */
  isOpen: boolean;
  onClose: () => void;
}

export type FilterPanelProps = FilterPanelBarProps | FilterPanelDrawerProps;
