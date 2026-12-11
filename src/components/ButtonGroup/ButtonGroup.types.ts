import type { ReactNode } from "react";
import type { ButtonProps } from "../Button/Button.types";

/** Botón declarado por configuración (para listas de acciones condicionales). */
export interface ButtonGroupItem extends ButtonProps {
  /** Key estable de React. */
  key: string;
}

export interface ButtonGroupProps {
  /** Botones declarados por configuración; se renderizan antes de `children`. */
  items?: ButtonGroupItem[];
  /** Contenido libre (botones, links, textos de estado). */
  children?: ReactNode;
  /** Dirección. Default: "row". */
  direction?: "row" | "column";
  /**
   * Alineación en fila. `stretch` reparte el ancho entre los botones (y apila en mobile).
   * Default: "start".
   */
  align?: "start" | "center" | "end" | "between" | "stretch";
  /** Separación. Default: "md". */
  gap?: "sm" | "md";
  /** Apila en columna en pantallas chicas (≤640px). Default: false. */
  stackOnMobile?: boolean;
  /** Nombre accesible del grupo (la raíz pasa a ser un `<fieldset>`, rol "group"). */
  ariaLabel?: string;
  className?: string;
}
