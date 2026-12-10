/** Estado que representa el indicador. `idle` no renderiza nada. */
export type StatusIndicatorStatus = "idle" | "loading" | "success" | "error";

export interface StatusIndicatorProps {
  /** Estado a mostrar. */
  status: StatusIndicatorStatus;
  /**
   * Nombre accesible del estado. Si se omite, el ícono es decorativo
   * (usar cuando el mismo estado ya se comunica en texto, p. ej. en el `hint` del campo).
   * @example label="Comprobando disponibilidad"
   */
  label?: string;
  /** Tamaño del ícono en px. Default: 16. */
  iconSize?: number;
  className?: string;
}
