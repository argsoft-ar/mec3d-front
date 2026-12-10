import type { EmptyStateProps } from "./EmptyState.types";
import "./EmptyState.css";

/** Estado vacío / sin resultados: ícono, título, descripción y acciones opcionales. */
function EmptyState({
  title,
  description,
  icon,
  actions,
  size = "md",
  tone = "muted",
  className = "",
}: Readonly<EmptyStateProps>) {
  return (
    <div
      className={`empty-state empty-state--${size} empty-state--${tone} ${className}`.trim()}
    >
      {icon && (
        <span className="empty-state__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <p className="empty-state__title">{title}</p>
      {description && <p className="empty-state__description">{description}</p>}
      {actions && <div className="empty-state__actions">{actions}</div>}
    </div>
  );
}

export default EmptyState;
