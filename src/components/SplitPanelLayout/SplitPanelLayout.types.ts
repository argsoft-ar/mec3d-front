import type { ReactNode } from "react";

export interface SplitPanelLayoutProps {
  /**
   * Panel decorativo a la izquierda (60% en desktop). El propio nodo decide si
   * se oculta en mobile.
   * @example aside={<BrandPanel />}
   */
  aside?: ReactNode;
  /** Marca/logo sobre la tarjeta; solo visible en mobile (cuando `aside` se oculta). */
  logo?: string;
  /** Texto bajo `logo` (también solo en mobile). */
  subtitle?: string;
  /** Título de la tarjeta (`h2`). */
  title: string;
  /** Mensaje de error sobre el contenido (`InlineAlert` danger, `role="alert"`). */
  error?: ReactNode;
  /**
   * Contenido principal (normalmente un `<Form>`). Los hijos directos de un
   * `<form>` aparecen escalonados al montar (si el usuario no pidió reducir movimiento).
   */
  children: ReactNode;
  /** Pie centrado bajo el contenido (p. ej. link a otra página). */
  footer?: ReactNode;
  className?: string;
}
