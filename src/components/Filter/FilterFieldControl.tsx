import type React from "react";
import { Search, X } from "lucide-react";
import FormField from "../Form/FormField";
import MultiSelectDropdown from "../MultiSelectDropdown/MultiSelectDropdown";
import type {
  DateRangeFilterField,
  FilterField,
  MultiSelectFilterField,
  NumberRangeFilterField,
  RatingFilterField,
  SearchFilterField,
  SelectFilterField,
} from "./FilterPanel.types";
import {
  DEFAULT_CLEAR_SEARCH_LABEL,
  DEFAULT_RATING_MAX,
  DEFAULT_SELECT_EMPTY_LABEL,
  defaultRatingLabel,
} from "./filterPanel.utils";

interface FilterFieldControlProps<F extends FilterField> {
  readonly field: F;
}

function SearchControl({ field }: FilterFieldControlProps<SearchFilterField>) {
  const clearLabel = field.clearLabel ?? DEFAULT_CLEAR_SEARCH_LABEL;
  return (
    <div className="filter-panel__section filter-panel__section--search">
      <FormField
        label={field.label}
        name={field.id}
        value={field.value}
        placeholder={field.placeholder}
        maxLength={field.maxLength}
        autoComplete="off"
        onChange={(e) => field.onChange(e.target.value)}
        leftElement={<Search size={16} strokeWidth={1.5} />}
        rightElement={
          field.clearable && field.value ? (
            <button
              type="button"
              className="filter-panel__clear"
              onClick={() => field.onChange("")}
              aria-label={clearLabel}
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          ) : undefined
        }
      />
    </div>
  );
}

function SelectControl({ field }: FilterFieldControlProps<SelectFilterField>) {
  const emptyLabel =
    field.emptyOptionLabel === undefined
      ? DEFAULT_SELECT_EMPTY_LABEL
      : field.emptyOptionLabel;
  return (
    <div className="filter-panel__section">
      <FormField
        label={field.label}
        name={field.id}
        type="select"
        value={field.value}
        options={field.options}
        placeholder={emptyLabel ?? undefined}
        hideEmptyOption={emptyLabel === null}
        onChange={(e) => field.onChange(e.target.value)}
      />
    </div>
  );
}

function MultiSelectControl({
  field,
}: FilterFieldControlProps<MultiSelectFilterField>) {
  return (
    <div className="filter-panel__section filter-panel__section--multi">
      <MultiSelectDropdown
        label={field.label}
        name={field.id}
        options={field.options}
        value={field.value}
        onChange={field.onChange}
        maxSelected={field.maxSelected}
        loading={field.loading}
        disabled={field.disabled}
        placeholder={field.placeholder}
        searchPlaceholder={field.searchPlaceholder}
        emptyMessage={field.emptyMessage}
        size="medium"
      />
    </div>
  );
}

interface RangeGroupProps {
  readonly label?: string;
  readonly children: React.ReactNode;
}

/** Agrupa los dos extremos de un rango: `fieldset` con leyenda si hay `label`. */
function RangeGroup({ label, children }: RangeGroupProps) {
  if (!label) {
    return (
      <div className="filter-panel__section filter-panel__section--range">
        <div className="filter-panel__range">{children}</div>
      </div>
    );
  }
  return (
    <fieldset className="filter-panel__section filter-panel__section--range filter-panel__fieldset">
      <legend className="filter-panel__label">{label}</legend>
      <div className="filter-panel__range filter-panel__range--grouped">
        {children}
      </div>
    </fieldset>
  );
}

function DateRangeControl({
  field,
}: FilterFieldControlProps<DateRangeFilterField>) {
  return (
    <RangeGroup label={field.label}>
      <FormField
        label={field.from.label}
        name={`${field.id}-from`}
        type="date"
        value={field.from.value}
        max={field.to.value || undefined}
        onChange={(e) => field.from.onChange(e.target.value)}
      />
      <FormField
        label={field.to.label}
        name={`${field.id}-to`}
        type="date"
        value={field.to.value}
        min={field.from.value || undefined}
        onChange={(e) => field.to.onChange(e.target.value)}
        error={field.error}
      />
    </RangeGroup>
  );
}

function NumberRangeControl({
  field,
}: FilterFieldControlProps<NumberRangeFilterField>) {
  return (
    <RangeGroup label={field.label}>
      <FormField
        label={field.from.label}
        name={`${field.id}-from`}
        type="number"
        value={field.from.value}
        placeholder={field.from.placeholder}
        min={field.min}
        max={field.max}
        step={field.step}
        onChange={(e) => field.from.onChange(e.target.value)}
      />
      <FormField
        label={field.to.label}
        name={`${field.id}-to`}
        type="number"
        value={field.to.value}
        placeholder={field.to.placeholder}
        min={field.min}
        max={field.max}
        step={field.step}
        onChange={(e) => field.to.onChange(e.target.value)}
        error={field.error}
      />
    </RangeGroup>
  );
}

function RatingControl({ field }: FilterFieldControlProps<RatingFilterField>) {
  const max = field.max ?? DEFAULT_RATING_MAX;
  const getLabel = field.getOptionLabel ?? defaultRatingLabel;
  const stars = Array.from({ length: max }, (_, i) => i + 1);
  return (
    <fieldset className="filter-panel__section filter-panel__fieldset">
      <legend className="filter-panel__label">{field.label}</legend>
      <div className="filter-panel__stars">
        {stars.map((star) => (
          <button
            key={star}
            type="button"
            className={`filter-panel__star${field.value >= star ? " filter-panel__star--active" : ""}`}
            onClick={() => field.onChange(field.value === star ? 0 : star)}
            aria-label={getLabel(star)}
            aria-pressed={field.value === star}
          >
            {field.value >= star ? "★" : "☆"}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Renderiza el control correspondiente al `kind` de la definición. */
function FilterFieldControl({ field }: FilterFieldControlProps<FilterField>) {
  switch (field.kind) {
    case "search":
      return <SearchControl field={field} />;
    case "select":
      return <SelectControl field={field} />;
    case "multi-select":
      return <MultiSelectControl field={field} />;
    case "date-range":
      return <DateRangeControl field={field} />;
    case "number-range":
      return <NumberRangeControl field={field} />;
    case "rating":
      return <RatingControl field={field} />;
  }
}

export default FilterFieldControl;
