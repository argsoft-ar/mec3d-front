import { Check, Loader2, X } from "lucide-react";
import type {
  StatusIndicatorProps,
  StatusIndicatorStatus,
} from "./StatusIndicator.types";
import "./StatusIndicator.css";

const ICONS: Record<Exclude<StatusIndicatorStatus, "idle">, typeof Check> = {
  loading: Loader2,
  success: Check,
  error: X,
};

/** Ícono de estado compacto (cargando / ok / error), p. ej. a la derecha de un input. */
function StatusIndicator({
  status,
  label,
  iconSize = 16,
  className = "",
}: Readonly<StatusIndicatorProps>) {
  if (status === "idle") return null;
  const Icon = ICONS[status];
  const classes =
    `status-indicator status-indicator--${status} ${className}`.trim();
  if (status === "loading") {
    return (
      <output className={classes} aria-label={label}>
        <Icon
          size={iconSize}
          className="status-indicator__spinner"
          aria-hidden="true"
        />
      </output>
    );
  }
  // El <svg> del ícono es la imagen nativa: con `label` lleva el nombre accesible;
  // sin `label` es decorativo.
  return (
    <span className={classes}>
      <Icon
        size={iconSize}
        aria-label={label}
        aria-hidden={label ? undefined : "true"}
      />
    </span>
  );
}

export default StatusIndicator;
