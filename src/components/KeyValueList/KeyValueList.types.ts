import type { ReactNode } from "react";

/** Fila etiqueta/valor. */
export interface KeyValueItem {
  /** Etiqueta (término). */
  label: string;
  /** Valor: texto o nodos (etiquetas, links…). Los vacíos se muestran con `emptyValue`. */
  value: ReactNode;
  /** Key de React si `label` puede repetirse. Default: `label`. */
  key?: string;
  /** Énfasis del valor. Default: el `emphasis` de la lista. */
  emphasis?: KeyValueEmphasis;
}

/** `default` texto normal, `strong` negrita, `accent` negrita en color primario (montos). */
export type KeyValueEmphasis = "default" | "strong" | "accent";

export interface KeyValueListProps {
  /** Filas en orden. */
  items: KeyValueItem[];
  /**
   * Disposición de cada fila:
   * - `inline`: etiqueta y valor juntos en línea ("Precio  $ 100").
   * - `justified`: etiqueta a la izquierda y valor a la derecha.
   * - `stacked`: etiqueta arriba, valor abajo.
   * Default: "inline".
   */
  layout?: "inline" | "justified" | "stacked";
  /** Énfasis por defecto de los valores. Default: "default". */
  emphasis?: KeyValueEmphasis;
  /** Tamaño tipográfico. Default: "sm". */
  size?: "sm" | "md";
  /** Texto para valores vacíos (`null`/`undefined`/`""`). Default: "—". */
  emptyValue?: string;
  className?: string;
}
