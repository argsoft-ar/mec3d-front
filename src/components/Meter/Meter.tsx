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
      <div
        className="meter__track"
        role="meter"
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={label}
      >
        <div className="meter__fill" />
      </div>
      {label && (
        <span className="meter__label" aria-hidden="true">
          {label}
        </span>
      )}
    </div>
  );
}

export default Meter;
