import type React from "react";

export interface TableAction<T> {
  label: string;
  icon: React.ReactNode;
  onClick: (row: T) => void;
  color?:
    | "default"
    | "primary"
    | "secondary"
    | "error"
    | "warning"
    | "info"
    | "success";
  disabled?: (row: T) => boolean;
}

export interface ColumnDef<T> {
  key: keyof T | string;
  header: string;
  width?: string | number;
  align?: "left" | "center" | "right";
  renderCell?: (value: unknown, row: T) => React.ReactNode;
  sortable?: boolean;
  /**
   * Recorta el contenido de la celda a N líneas con "…" (line-clamp).
   * El texto completo se expone como tooltip nativo (`title`): por defecto el
   * valor crudo de la celda si es texto/número, o lo que devuelva `cellTitle`.
   * Reemplaza los `<span className="...__text" title=...>` armados a mano.
   * @example { key: "motivo", header: "Motivo", truncateLines: 3 }
   */
  truncateLines?: 1 | 2 | 3;
  /**
   * Tooltip (`title`) de la celda. Útil junto a `truncateLines` cuando el texto
   * visible no es el valor crudo (p. ej. "Liberar: nota" → `row.nota`).
   * Devolver `undefined` omite el tooltip.
   */
  cellTitle?: (value: unknown, row: T) => string | undefined;
}

export interface FilterableField<T> {
  key: keyof T | string;
  label: string;
  options: string[];
}

/** Paginación controlada por el servidor: `page` es 0-based y `total` el conteo global. */
export interface ServerPagination {
  page: number;
  rowsPerPage: number;
  total: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
}

/**
 * Selección múltiple controlada. Agrega una columna de checkboxes y un
 * "seleccionar todo" que actúa sobre las filas visibles (página actual)
 * seleccionables; los ids de otras páginas se conservan.
 */
export interface TableSelection<T> {
  /** Ids seleccionados (controlado; puede incluir ids de otras páginas). */
  selectedIds: Array<string | number>;
  /** Nuevo arreglo completo de ids seleccionados. */
  onChange: (ids: Array<string | number>) => void;
  /** Filas no seleccionables muestran el checkbox deshabilitado. Default: todas seleccionables. */
  isSelectable?: (row: T) => boolean;
  /** Nombre accesible del checkbox de cada fila. Default: "Seleccionar fila <id>". */
  getRowLabel?: (row: T) => string;
  /** Oculta el contador "N seleccionados" de la toolbar. Default: false. */
  hideCount?: boolean;
}

export interface DataTableProps<T extends { id: string | number }> {
  columns: ColumnDef<T>[];
  rows: T[];
  actions?: TableAction<T>[];
  emptyMessage?: string;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  /** Búsqueda local (filtra `rows` en cliente). Para filtros de servidor usar `FilterPanel` arriba de la tabla. */
  searchable?: boolean;
  pagination?: boolean;
  rowsPerPageOptions?: number[];
  /** Filtros locales (filtran `rows` en cliente). Para filtros de servidor usar `FilterPanel` arriba de la tabla. */
  filterableFields?: FilterableField<T>[];
  /** Si se define, las filas ya vienen paginadas y la tabla no las vuelve a recortar. */
  serverPagination?: ServerPagination;
  /**
   * Hace la fila clickeable (navegar a un detalle). La fila queda enfocable con
   * Tab y se activa con Enter/Espacio. Los clicks en botones de acciones,
   * checkboxes, links o inputs dentro de la fila NO disparan `onRowClick`.
   */
  onRowClick?: (row: T) => void;
  /**
   * Nombre accesible de la fila clickeable (se anuncia junto al contenido vía
   * `aria-description`). Ej: `(row) => \`Ver detalle de la compra ${row.id}\``.
   */
  getRowActionLabel?: (row: T) => string;
  /** Selección múltiple con checkboxes (ver `TableSelection`). */
  selection?: TableSelection<T>;
  /**
   * Indica una carga en curso: muestra una barra de progreso, atenúa el cuerpo,
   * bloquea la interacción y setea `aria-busy`. Con 0 filas muestra `loadingMessage`.
   */
  loading?: boolean;
  /** Mensaje del cuerpo cuando `loading` y no hay filas. Default: "Cargando...". */
  loadingMessage?: string;
  /** Mensaje de error mostrado arriba de la tabla con `role="alert"`. */
  error?: string | null;
  /** Acción opcional junto al error (p. ej. `<Button title="Reintentar" />`). */
  errorAction?: React.ReactNode;
  /**
   * Contenido extra a la derecha de la toolbar (p. ej. `<Button title="Pagar lote" />`).
   * Fuerza la aparición de la toolbar.
   */
  toolbarActions?: React.ReactNode;
  /** Nombre accesible de la tabla (`aria-label` del `<table>`). */
  ariaLabel?: string;
}
