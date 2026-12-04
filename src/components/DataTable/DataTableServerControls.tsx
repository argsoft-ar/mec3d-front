import { useId } from "react";
import {
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { Search, X } from "lucide-react";
import type { ServerFilter, ServerSearch } from "./DataTable.types";

interface ServerFilterSelectProps {
  filter: ServerFilter;
}

/** Select controlado de un filtro de servidor, etiquetado vía `aria-labelledby`. */
export function ServerFilterSelect({
  filter,
}: Readonly<ServerFilterSelectProps>) {
  const labelId = useId();
  const allLabel = filter.allLabel === undefined ? "Todos" : filter.allLabel;

  return (
    <div className="data-table__server-filter">
      <span id={labelId} className="data-table__server-filter-label">
        {filter.label}
      </span>
      <Select
        size="small"
        name={filter.key}
        labelId={labelId}
        value={filter.value}
        displayEmpty={allLabel !== null}
        onChange={(e) => filter.onChange(e.target.value)}
        className="data-table__server-filter-select"
      >
        {allLabel !== null && <MenuItem value="">{allLabel}</MenuItem>}
        {filter.options.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
    </div>
  );
}

interface ServerSearchFieldProps {
  search: ServerSearch;
}

/** Input de búsqueda siempre visible y controlado por el consumidor. */
export function ServerSearchField({ search }: Readonly<ServerSearchFieldProps>) {
  const placeholder = search.placeholder ?? "Buscar...";
  return (
    <TextField
      size="small"
      placeholder={placeholder}
      value={search.value}
      onChange={(e) => search.onChange(e.target.value)}
      className="data-table__search data-table__search--static"
      slotProps={{
        htmlInput: { "aria-label": search.ariaLabel ?? placeholder },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search size={16} aria-hidden="true" />
            </InputAdornment>
          ),
          endAdornment: search.value ? (
            <IconButton
              size="small"
              onClick={() => search.onChange("")}
              className="data-table__search-close"
              aria-label="Limpiar búsqueda"
            >
              <X size={16} strokeWidth={1.5} />
            </IconButton>
          ) : undefined,
        },
      }}
    />
  );
}
