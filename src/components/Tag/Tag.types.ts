import type { TagVariant } from "../../types";

/** Estilo de relleno: suave (fondo tenue), sólido (estado destacado) o contorno. */
export type TagAppearance = "soft" | "solid" | "outline";

/** Forma del borde: esquinas redondeadas o píldora. */
export type TagShape = "rounded" | "pill";

export interface TagProps {
  /** Texto de la etiqueta. */
  label: string;
  /** Si se define, muestra un botón para quitar la etiqueta. */
  onRemove?: () => void;
  /** Nombre accesible del botón de quitar. Default: `Quitar {label}`. */
  removeLabel?: string;
  /** Deshabilita el botón de quitar. */
  disabled?: boolean;
  /** Tamaño. Default: "md". */
  size?: "sm" | "md";
  /** Color semántico. Default: "primary". */
  variant?: TagVariant;
  /**
   * Relleno. Default: "soft". `solid` se usa para estados (texto en mayúsculas).
   * @example <Tag label="Trato cerrado" variant="success" appearance="solid" shape="pill" />
   */
  appearance?: TagAppearance;
  /** Forma. Default: "rounded". */
  shape?: TagShape;
  /** Tooltip nativo (`title`) con información extra (p. ej. el texto completo o un motivo). */
  title?: string;
  /** Clase CSS adicional. */
  className?: string;
}
