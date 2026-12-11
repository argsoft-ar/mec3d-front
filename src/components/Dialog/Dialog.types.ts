import type { ReactNode } from "react";

/** Tono semántico: colorea el ícono del encabezado. */
export type DialogTone = "danger" | "warning" | "info";

export interface DialogProps {
  /** Controla la visibilidad. Cerrado no renderiza nada. */
  open: boolean;
  /** Título (también nombre accesible del diálogo). */
  title: string;
  /** Se invoca con Escape o clic fuera del diálogo. */
  onClose: () => void;
  /** Ícono centrado sobre el título. */
  icon?: ReactNode;
  /** Color del ícono. Default: "info". */
  tone?: DialogTone;
  /** Párrafo bajo el título. */
  description?: ReactNode;
  /** Contenido libre (campos, listas, avisos). */
  children?: ReactNode;
  /** "stack" apila los hijos en columna con separación y alineados a la izquierda. Default: "default". */
  contentLayout?: "default" | "stack";
  /** Acciones al pie (normalmente un `ButtonGroup`). */
  actions?: ReactNode;
  /** Ancho máximo. Default: "sm" (420px). */
  size?: "sm" | "md";
  /** Nombre accesible del fondo clickeable que cierra el diálogo. Default: "Cerrar". */
  closeLabel?: string;
  className?: string;
}
