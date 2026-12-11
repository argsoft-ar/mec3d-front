import type { ReactNode } from "react";

export interface StackProps {
  children: ReactNode;
  /** Dirección. Default: "column". */
  direction?: "column" | "row";
  /** Separación entre hijos. Default: "md". xs=0.5rem, sm=0.75rem, md=1rem, lg=1.5rem, xl=2rem. */
  gap?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Alineación en el eje cruzado. Default: "stretch" (columna) / "center" (fila). */
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  /** Distribución en el eje principal. Default: "start". */
  justify?: "start" | "center" | "end" | "between";
  /** Permite que los hijos pasen a la línea siguiente (filas). Default: false. */
  wrap?: boolean;
  /** Elemento raíz semántico. Default: "div". */
  as?: "div" | "section" | "header" | "footer";
  /** Nombre accesible (para `section`). */
  ariaLabel?: string;
  className?: string;
}
