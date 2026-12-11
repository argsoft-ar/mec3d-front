import { Eraser, X } from "lucide-react";
import Button from "../Button/Button";
import FilterFieldControl from "./FilterFieldControl";
import type { FilterPanelProps } from "./FilterPanel.types";
import {
  DEFAULT_FILTER_PANEL_LABELS,
  hasAnyActiveFilter,
} from "./filterPanel.utils";
import "./FilterPanel.css";

/**
 * Panel de filtros declarativo y agnóstico del dominio: recibe una lista de
 * definiciones (`fields`) controladas por el consumidor y las renderiza como
 * barra horizontal (`layout="bar"`) o como panel/drawer (`layout="panel"`).
 */
function FilterPanel(props: Readonly<FilterPanelProps>) {
  const {
    fields,
    onReset,
    hasActiveFilters,
    labels,
    className = "",
    layout = "bar",
  } = props;
  const heading = labels?.heading ?? DEFAULT_FILTER_PANEL_LABELS.heading;
  const resetLabel = labels?.reset ?? DEFAULT_FILTER_PANEL_LABELS.reset;
  const closeLabel = labels?.close ?? DEFAULT_FILTER_PANEL_LABELS.close;
  const canReset = hasActiveFilters ?? hasAnyActiveFilter(fields);

  const isDrawer = props.layout === "panel";
  const isOpen = isDrawer && props.isOpen;

  const classes = [
    "filter-panel",
    `filter-panel--${layout}`,
    isOpen ? "filter-panel--open" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {isDrawer && (
        <div
          className={`filter-panel__backdrop${isOpen ? " filter-panel__backdrop--visible" : ""}`}
          onClick={props.onClose}
          aria-hidden="true"
        />
      )}

      <aside className={classes} aria-label={heading}>
        {isDrawer && (
          <div className="filter-panel__header">
            <span className="filter-panel__heading">{heading}</span>
            <button
              className="filter-panel__close"
              onClick={props.onClose}
              aria-label={closeLabel}
              type="button"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          </div>
        )}

        {fields.map((field) => (
          <FilterFieldControl key={field.id} field={field} />
        ))}

        {onReset && (
          <div className="filter-panel__section filter-panel__section--reset">
            <Button
              title={resetLabel}
              variant="outline"
              size="sm"
              icon={<Eraser size={16} strokeWidth={2} />}
              disabled={!canReset}
              onClick={onReset}
              className="filter-panel__reset"
            />
          </div>
        )}
      </aside>
    </>
  );
}

export default FilterPanel;
