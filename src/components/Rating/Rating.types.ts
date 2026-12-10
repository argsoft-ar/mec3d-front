export interface RatingProps {
  /** Valor actual (0..max). Se redondea para pintar estrellas. */
  value: number;
  /** Cantidad de estrellas. Default: 5. */
  max?: number;
  /** Muestra el valor numérico junto a las estrellas. Default: true. */
  showValue?: boolean;
  /** Decimales del valor numérico. Default: 1. */
  decimals?: number;
  /** Texto extra a la derecha (p. ej. "(12 reseñas)"). */
  caption?: string;
  /**
   * Nombre accesible de las estrellas. Default: `{value} de {max} estrellas`.
   */
  getLabel?: (value: number, max: number) => string;
  /** Tamaño tipográfico. Default: "md". */
  size?: "sm" | "md";
  className?: string;
}
