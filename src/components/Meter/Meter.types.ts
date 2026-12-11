/** Color semántico del relleno (y de la etiqueta). */
export type MeterTone = "danger" | "warning" | "success" | "info";

/** Porcentaje de relleno, en pasos de 25 (valor del `<meter>` nativo, sin estilos en línea). */
export type MeterValue = 0 | 25 | 50 | 75 | 100;

export interface MeterProps {
  /** Porcentaje lleno. */
  value: MeterValue;
  /** Color del relleno. Default: "info". */
  tone?: MeterTone;
  /** Texto visible bajo la barra, alineado al final y con el color de `tone`. */
  label?: string;
  /** Nombre accesible del medidor (p. ej. "Seguridad de la contraseña"). */
  ariaLabel?: string;
  className?: string;
}
