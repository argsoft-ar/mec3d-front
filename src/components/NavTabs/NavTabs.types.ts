import type { NavLink } from "../../types";

/** Pestaña de navegación: reutiliza `NavLink` (label, path, icon, badgeCount). */
export interface NavTabItem extends NavLink {
  /**
   * Activa solo con coincidencia exacta de ruta (ver `end` de react-router).
   * Usar en la pestaña "índice" (p. ej. `/admin`) para que no quede activa
   * también en `/admin/compras`.
   */
  end?: boolean;
  /** Nombre accesible del contador `badgeCount` (p. ej. "3 transferencias pendientes"). Default: el número. */
  badgeLabel?: string;
}

export interface NavTabsProps {
  /** Pestañas en orden. La activa se resuelve con la URL actual y recibe `aria-current="page"`. */
  items: NavTabItem[];
  /** Nombre accesible del `<nav>` (obligatorio: distingue esta navegación de la principal). */
  ariaLabel: string;
  /** Estilo visual. Default: "underline". */
  variant?: "underline" | "pills";
  /** Tamaño. Default: "medium". */
  size?: "small" | "medium";
  /** Clase CSS adicional. */
  className?: string;
}
