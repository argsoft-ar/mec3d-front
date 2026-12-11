import type { ReactNode } from "react";

/** Ítem navegable de `NavList`. */
export interface NavListItem {
  /** Key estable. */
  key: string;
  /** Ruta interna (react-router). */
  to: string;
  /** Estado de navegación que se pasa al `Link`. */
  state?: unknown;
  /** Texto principal (truncado a una línea). */
  title: string;
  /** Contenido a la derecha del título (p. ej. un `Badge`). */
  trailing?: ReactNode;
  /** Línea destacada bajo el título (color primario, truncada). */
  highlight?: string;
  /** Línea secundaria (atenuada, truncada). */
  description?: string;
  /** Ítem de la ruta actual (`aria-current="page"`). */
  active?: boolean;
  /** Resalta el título (p. ej. contenido sin leer). */
  emphasized?: boolean;
}

export interface NavListProps {
  items: NavListItem[];
  /** Texto cuando no hay ítems. */
  emptyText?: string;
  /** Nombre accesible de la navegación. */
  ariaLabel?: string;
  className?: string;
}
