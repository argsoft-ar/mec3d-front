import type { CodeDisplayProps } from "./CodeDisplay.types";
import "./CodeDisplay.css";

/** Código destacado (espaciado ancho, color primario) para leer o dictar. */
function CodeDisplay({
  value,
  icon,
  emptyValue = "—",
  ariaLabel,
  className = "",
}: Readonly<CodeDisplayProps>) {
  return (
    <output
      className={`code-display ${className}`.trim()}
      aria-label={ariaLabel}
    >
      {icon && (
        <span className="code-display__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="code-display__value">{value || emptyValue}</span>
    </output>
  );
}

export default CodeDisplay;
