import type { MeterProps } from "./Meter.types";
import "./Meter.css";

/** Barra de progreso/nivel con color semántico y etiqueta opcional. */
function Meter({
  value,
  tone = "info",
  label,
  ariaLabel,
  className = "",
}: Readonly<MeterProps>) {
  return (
    <div className={`meter meter--${tone} meter--w-${value} ${className}`.trim()}>
      <meter
        className="meter__track"
        min={0}
        max={100}
        value={value}
        aria-label={ariaLabel}
        aria-valuetext={label}
      />
      {label && (
        <span className="meter__label" aria-hidden="true">
          {label}
        </span>
      )}
    </div>
  );
}

export default Meter;
