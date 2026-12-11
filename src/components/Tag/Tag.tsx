import type { TagProps } from "./Tag.types";
import "./Tag.css";

/** Etiqueta/chip genérica (material, estado, formato…), opcionalmente removible. */
function Tag({
  label,
  onRemove,
  removeLabel,
  disabled,
  size = "md",
  variant = "primary",
  appearance = "soft",
  shape = "rounded",
  title,
  className = "",
}: Readonly<TagProps>) {
  const classes = [
    "tag",
    `tag--${size}`,
    `tag--${variant}`,
    `tag--${appearance}`,
    `tag--${shape}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} title={title}>
      {label}
      {onRemove && (
        <button
          className="tag__remove"
          onClick={onRemove}
          disabled={disabled}
          aria-label={removeLabel ?? `Quitar ${label}`}
          type="button"
        >
          &times;
        </button>
      )}
    </span>
  );
}

export default Tag;
