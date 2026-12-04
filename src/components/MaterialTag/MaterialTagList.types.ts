import type { TagVariant } from "../../types";

/** Etiqueta con color propio dentro de `MaterialTagList`. */
export interface MaterialTagListItem {
  label: string;
  /** Color semántico; default: el `variant` de la lista. */
  variant?: TagVariant;
  /** Tooltip nativo de la etiqueta. */
  title?: string;
  /** Key de React si `label` puede repetirse. Default: `label`. */
  key?: string;
}

export interface MaterialTagListProps {
  /**
   * Etiquetas a mostrar. Acepta strings (retrocompatible, usan `variant`) u
   * objetos con color propio. Para listas condicionales filtrar antes los vacíos.
   * @example items={[{ label: "Pagable", variant: "success" }, "Sin cuenta"]}
   */
  items: Array<string | MaterialTagListItem>;
  /** Cantidad máxima de etiquetas visibles; el resto se resume como "+N". */
  max?: number;
  size?: "sm" | "md";
  /** Nombre accesible de la lista. Default: "Materiales". */
  ariaLabel?: string;
  className?: string;
  /** Color por defecto de los items string. Default: "primary". */
  variant?: TagVariant;
  /** Disposición: en fila con wrap (default) o apiladas en columna. */
  direction?: "row" | "column";
}
