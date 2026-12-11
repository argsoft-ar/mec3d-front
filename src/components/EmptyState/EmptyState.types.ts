import type { ReactNode } from "react";

export interface EmptyStateProps {
  /** Mensaje principal. */
  title: ReactNode;
  /** Texto secundario bajo el título. */
  description?: ReactNode;
  /** Ícono decorativo sobre el título. */
  icon?: ReactNode;
  /** Acciones (botones) bajo el texto. */
  actions?: ReactNode;
  /**
   * Densidad: `sm` = texto suelto alineado al inicio (listas cortas, dentro de cards),
   * `md` = bloque centrado, `lg` = bloque centrado con mucho aire (página vacía).
   * Default: "md".
   */
  size?: "sm" | "md" | "lg";
  /**
   * Énfasis del título: `muted` (default) para "no hay datos", `strong` para
   * mensajes que requieren atención.
   */
  tone?: "muted" | "strong";
  className?: string;
}
