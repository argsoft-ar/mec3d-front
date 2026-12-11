import type { ReactNode } from "react";

/** Color semántico del texto. */
export type TextTone =
  | "primary"
  | "secondary"
  | "muted"
  | "accent"
  | "success"
  | "warning"
  | "danger";

export interface TextProps {
  children: ReactNode;
  /**
   * Elemento: `p` para párrafos, `span` en línea, `time` para fechas (usar `dateTime`).
   * Default: "span".
   */
  as?: "span" | "p" | "time";
  /** Tamaño. Default: "sm". */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Color. Default: "secondary". */
  tone?: TextTone;
  /** Peso. Default: "normal". */
  weight?: "normal" | "medium" | "semibold" | "bold";
  /** Alineación. Default: hereda. */
  align?: "start" | "center" | "end";
  /** Valor ISO para `as="time"`. */
  dateTime?: string;
  /** Tooltip nativo. */
  title?: string;
  /** Rol ARIA (p. ej. "alert" para errores en línea). */
  role?: "alert" | "status";
  /** Ícono decorativo a la izquierda del texto. */
  icon?: ReactNode;
  className?: string;
}
