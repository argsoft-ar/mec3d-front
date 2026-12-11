import type { ReactNode } from "react";

export interface SidebarLayoutProps {
  /** Columna lateral (navegación, listados). */
  sidebar: ReactNode;
  /** Contenido principal. */
  children: ReactNode;
  /** Nombre accesible de la región lateral (`<aside>`). */
  sidebarLabel?: string;
  /** Nombre accesible del contenido principal (`<section>`). */
  contentLabel?: string;
  className?: string;
}
