import { Check, X } from "lucide-react";
import type { ChecklistProps } from "./Checklist.types";
import "./Checklist.css";

/** Lista de requisitos con estado cumplido/pendiente (tilde o cruz). */
function Checklist({
  items,
  appearance = "plain",
  ariaLabel,
  metLabel = "Cumplido",
  unmetLabel = "Pendiente",
  className = "",
}: Readonly<ChecklistProps>) {
  return (
    <ul
      className={`checklist checklist--${appearance} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      {items.map((item) => (
        <li
          key={item.label}
          className={`checklist__item${item.met ? " checklist__item--met" : ""}`}
        >
          <span className="checklist__icon" aria-hidden="true">
            {item.met ? <Check size={12} /> : <X size={12} />}
          </span>
          <span className="checklist__status">
            {item.met ? metLabel : unmetLabel}:
          </span>
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export default Checklist;
