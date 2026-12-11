import type { ReactNode } from "react";

export interface CodeDisplayProps {
  /** Código a mostrar. Si es `null`/vacío se muestra `emptyValue`. */
  value: string | null;
  /** Ícono decorativo a la izquierda. */
  icon?: ReactNode;
  /** Texto cuando no hay código. Default: "—". */
  emptyValue?: string;
  /** Nombre accesible (p. ej. "Código de entrega"). */
  ariaLabel?: string;
  className?: string;
}
