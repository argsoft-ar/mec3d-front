import type { TagVariant } from "../../types";
import "./MaterialTag.css";

interface MaterialTagProps {
  label: string;
  onRemove?: () => void;
  disabled?: boolean;
  size?: "sm" | "md";
  /** Color semántico; "primary" es el estilo histórico de las etiquetas de material. */
  variant?: TagVariant;
  /** Tooltip nativo (`title`) con información extra (p. ej. el texto completo o un motivo). */
  title?: string;
}

export default function MaterialTag({
  label,
  onRemove,
  disabled,
  size = "md",
  variant = "primary",
  title,
}: Readonly<MaterialTagProps>) {
  return (
    <span
      className={`material-tag material-tag--${size} material-tag--${variant}`}
      title={title}
    >
      {label}
      {onRemove && (
        <button
          className="material-tag__remove"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Quitar ${label}`}
          type="button"
        >
          &times;
        </button>
      )}
    </span>
  );
}
