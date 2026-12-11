import type React from "react";
import type { TagVariant } from "../../types";

/** Etiqueta opcional junto al valor (ej. un estado). */
export interface StatBadge {
  label: string;
  variant: TagVariant;
}

export interface StatProps {
  /** Valor destacado (ya formateado). */
  value: React.ReactNode;
  /** Descripción bajo el valor (en `inline`) o leyenda corta. */
  label?: string;
  /** Texto secundario bajo la etiqueta. */
  caption?: string;
  badge?: StatBadge;
  /** Tamaño del valor. Default: "lg". */
  size?: "md" | "lg";
  className?: string;
}

export interface StatItem {
  key: string;
  label: string;
  value: string;
  caption?: string;
  icon?: React.ReactNode;
  /** Etiqueta opcional junto al valor (ej. un estado). */
  badge?: StatBadge;
}

export interface StatGroupProps {
  items: StatItem[];
  /**
   * `cards`: cada stat en una `Card` (ícono + título + valor).
   * `inline`: fila de valores grandes con su etiqueta debajo, sin chrome.
   * Default: "cards".
   */
  layout?: "cards" | "inline";
  className?: string;
}
