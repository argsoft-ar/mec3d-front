import type { ReactNode } from "react";

export interface GridProps {
  children: ReactNode;
  /**
   * Ancho mínimo de cada celda en grilla auto-fill:
   * `sm` 220px, `md` 300px, `lg` 320px. Se ignora si se pasa `columns`.
   * Default: "md".
   */
  minItemWidth?: "sm" | "md" | "lg";
  /**
   * Columnas fijas en desktop (1 en mobile, 2 desde 480/640px y N desde 768/1024px).
   * @example columns={4} // catálogos destacados
   */
  columns?: 1 | 2 | 3 | 4;
  /** Separación. Default: "lg". `xs` para listas compactas. */
  gap?: "xs" | "sm" | "md" | "lg";
  /** Elemento raíz. Con "ul" cada hijo se envuelve en un `<li>` automáticamente. Default: "div". */
  as?: "div" | "ul";
  /** Nombre accesible (solo con `as="ul"` o regiones). */
  ariaLabel?: string;
  className?: string;
}
