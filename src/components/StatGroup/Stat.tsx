import Tag from "../Tag/Tag";
import type { StatProps } from "./StatGroup.types";
import "./StatGroup.css";

/** Valor destacado con etiqueta, leyenda y estado opcionales. */
function Stat({
  value,
  label,
  caption,
  badge,
  size = "lg",
  className = "",
}: Readonly<StatProps>) {
  return (
    <div className={`stat stat--${size} ${className}`.trim()}>
      <span className="stat__value">{value}</span>
      {label && <span className="stat__label">{label}</span>}
      {badge && <Tag label={badge.label} variant={badge.variant} size="sm" />}
      {caption && <p className="stat__caption">{caption}</p>}
    </div>
  );
}

export default Stat;
