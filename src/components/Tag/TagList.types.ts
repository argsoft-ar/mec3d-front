import type { TagVariant } from "../../types";
import type { TagAppearance, TagShape } from "./Tag.types";

/** Etiqueta con color propio dentro de `TagList`. */
export interface TagListItem {
  label: string;
  /** Color semántico; default: el `variant` de la lista. */
  variant?: TagVariant;
  /** Tooltip nativo de la etiqueta. */
  title?: string;
  /** Key de React si `label` puede repetirse. Default: `label`. */
  key?: string;
  /** Si se define, la etiqueta muestra el botón de quitar. */
  onRemove?: () => void;
  /** Relleno propio; default: el `appearance` de la lista. */
  appearance?: TagAppearance;
}

export interface TagListProps {
  /**
   * Etiquetas a mostrar. Acepta strings (usan `variant`) u objetos con color propio.
   * Para listas condicionales filtrar antes los vacíos.
   * @example items={[{ label: "Pagable", variant: "success" }, "Sin cuenta"]}
   */
  items: Array<string | TagListItem>;
  /** Cantidad máxima de etiquetas visibles; el resto se resume como "+N". */
  max?: number;
  size?: "sm" | "md";
  /** Nombre accesible de la lista (recomendado: describe qué se lista). */
  ariaLabel?: string;
  className?: string;
  /** Color por defecto de los items string. Default: "primary". */
  variant?: TagVariant;
  /** Relleno de todas las etiquetas. Default: "soft". */
  appearance?: TagAppearance;
  /** Forma de todas las etiquetas. Default: "rounded". */
  shape?: TagShape;
  /** Disposición: en fila con wrap (default) o apiladas en columna. */
  direction?: "row" | "column";
  /** Deshabilita los botones de quitar. */
  disabled?: boolean;
  /** Nombre accesible del botón de quitar de cada item. Default: `Quitar {label}`. */
  getRemoveLabel?: (label: string) => string;
}
