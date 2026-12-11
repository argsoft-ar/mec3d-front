import type { RatingProps } from "./Rating.types";
import "./Rating.css";

const defaultLabel = (value: number, max: number) =>
  `${value} de ${max} estrellas`;

/** Calificación de solo lectura con estrellas, valor y leyenda opcionales. */
function Rating({
  value,
  max = 5,
  showValue = true,
  decimals = 1,
  caption,
  getLabel = defaultLabel,
  size = "md",
  className = "",
}: Readonly<RatingProps>) {
  const filled = Math.round(value);
  return (
    <span className={`rating rating--${size} ${className}`.trim()}>
      <span
        className="rating__stars"
        role="img"
        aria-label={getLabel(value, max)}
      >
        {Array.from({ length: max }, (_, i) => (
          <span
            key={i}
            className={`rating__star${i < filled ? " rating__star--filled" : ""}`}
            aria-hidden="true"
          >
            {i < filled ? "★" : "☆"}
          </span>
        ))}
      </span>
      {showValue && (
        <span className="rating__value">{value.toFixed(decimals)}</span>
      )}
      {caption && <span className="rating__caption">{caption}</span>}
    </span>
  );
}

export default Rating;
