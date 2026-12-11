import type { ReactNode } from "react";

export type InlineAlertVariant =
  "info" | "success" | "warning" | "danger" | "neutral";

/**
 * Cómo anuncian los lectores de pantalla el aviso:
 * - `assertive`: `role="alert"` (errores; interrumpe).
 * - `polite`: `<output>` (estado; espera a que el lector termine).
 * - `off`: sin región viva (texto informativo estático).
 */
export type InlineAlertLive = "assertive" | "polite" | "off";

export interface InlineAlertProps {
  /** Mensaje. Admite nodos (p. ej. un `<Link>` dentro del texto). */
  children?: ReactNode;
  /** Título en negrita sobre el mensaje. */
  title?: string;
  /** Color semántico. Default: "info". */
  variant?: InlineAlertVariant;
  /**
   * Ícono a la izquierda. `undefined` usa el ícono por defecto de la variante;
   * `null` lo oculta.
   */
  icon?: ReactNode;
  /** Acciones a la derecha/abajo del mensaje (p. ej. `<Button title="Reintentar" />`). */
  actions?: ReactNode;
  /**
   * Disposición de `actions`: `inline` a la derecha del mensaje (default) o
   * `stacked` debajo, a lo ancho y apiladas (avisos con CTA principal).
   */
  actionsLayout?: "inline" | "stacked";
  /** Región viva. Default: "assertive" para `danger`, "polite" para el resto. */
  live?: InlineAlertLive;
  /** Tamaño. Default: "medium". */
  size?: "small" | "medium";
  /** Clase CSS adicional. */
  className?: string;
}
