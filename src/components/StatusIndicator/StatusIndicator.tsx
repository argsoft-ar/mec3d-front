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
  const icon = (
    <Icon
      size={iconSize}
      className={status === "loading" ? "status-indicator__spinner" : undefined}
      aria-hidden="true"
    />
  );

  if (status === "loading") {
    return (
      <output className={classes} aria-label={label}>
        {icon}
      </output>
    );
  }
  return (
    <span
      className={classes}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {icon}
    </span>
  );
}

export default StatusIndicator;
