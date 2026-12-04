import { useState, useMemo } from "react";
import type React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Typography,
  TableSortLabel,
  TablePagination,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  Toolbar,
  Box,
  Checkbox,
  LinearProgress,
} from "@mui/material";
import { Search, X } from "lucide-react";
import InlineAlert from "../InlineAlert/InlineAlert";
import type { ColumnDef, DataTableProps } from "./DataTable.types";
import { ServerFilterSelect, ServerSearchField } from "./DataTableServerControls";
import {
  getCellValue,
  isFromNestedInteractive,
  toSafeString,
} from "./dataTable.utils";
import "./DataTable.css";

const DEFAULT_ROWS_PER_PAGE_OPTIONS = [5, 10, 25];
const EMPTY_FILTERABLE_FIELDS: never[] = [];
const EMPTY_SERVER_FILTERS: never[] = [];

function renderCellContent<T>(col: ColumnDef<T>, row: T): React.ReactNode {
  const value = getCellValue(row, String(col.key));
  const content = col.renderCell
    ? col.renderCell(value, row)
    : toSafeString(value);
  const defaultTitle =
    col.truncateLines && !col.renderCell
      ? toSafeString(value) || undefined
      : undefined;
  const title = col.cellTitle ? col.cellTitle(value, row) : defaultTitle;

  if (!col.truncateLines && !title) return content;
  const clampClass = col.truncateLines
    ? ` data-table__cell-text--clamp-${col.truncateLines}`
    : "";
  return (
    <span className={`data-table__cell-text${clampClass}`} title={title}>
      {content}
    </span>
  );
}

function DataTable<T extends { id: string | number }>({
  columns,
  rows,
  actions = [],
  emptyMessage = "No hay datos disponibles",
  stickyHeader = true,
  maxHeight,
  searchable = false,
  pagination = false,
  rowsPerPageOptions = DEFAULT_ROWS_PER_PAGE_OPTIONS,
  filterableFields = EMPTY_FILTERABLE_FIELDS,
  serverPagination,
  serverSearch,
  serverFilters = EMPTY_SERVER_FILTERS,
  onRowClick,
  getRowActionLabel,
  selection,
  loading,
  loadingMessage = "Cargando...",
  error,
  errorAction,
  toolbarActions,
  ariaLabel,
}: Readonly<DataTableProps<T>>) {
  const hasActions = actions.length > 0;
  const localSearch = searchable && !serverSearch;
  const showSelectionCount = Boolean(selection && !selection.hideCount);
  const hasToolbar =
    localSearch ||
    filterableFields.length > 0 ||
    Boolean(serverSearch) ||
    serverFilters.length > 0 ||
    Boolean(toolbarActions) ||
    showSelectionCount;
  const columnCount =
    columns.length + (hasActions ? 1 : 0) + (selection ? 1 : 0);

  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc" | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchClosing, setSearchClosing] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(rowsPerPageOptions[0]);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});

  const handleSort = (key: string) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null);
      setSortDir(null);
    }
    setPage(0);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPage(0);
  };

  const handleFilter = (key: string, value: string) => {
    setFilterValues((prev) => ({ ...prev, [key]: value }));
    setPage(0);
  };

  const handleSearchClose = () => {
    setSearchClosing(true);
  };

  const handleSearchAnimationEnd = () => {
    if (!searchClosing) return;
    setSearchOpen(false);
    setSearchClosing(false);
    setSearchTerm("");
    setPage(0);
  };

  const processedRows = useMemo(() => {
    let result = [...rows];

    if (localSearch && searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      result = result.filter((row) =>
        columns.some((col) =>
          toSafeString(getCellValue(row, String(col.key)))
            .toLowerCase()
            .includes(lower),
        ),
      );
    }

    filterableFields.forEach((field) => {
      const selected = filterValues[String(field.key)];
      if (selected) {
        result = result.filter(
          (row) =>
            toSafeString(getCellValue(row, String(field.key))) === selected,
        );
      }
    });

    if (sortKey && sortDir) {
      result = result.slice().sort((a, b) => {
        const aVal = getCellValue(a, sortKey);
        const bVal = getCellValue(b, sortKey);
        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortDir === "asc" ? aVal - bVal : bVal - aVal;
        }
        const aStr = toSafeString(aVal).toLowerCase();
        const bStr = toSafeString(bVal).toLowerCase();
        if (aStr < bStr) return sortDir === "asc" ? -1 : 1;
        if (aStr > bStr) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [
    rows,
    localSearch,
    searchTerm,
    columns,
    filterableFields,
    filterValues,
    sortKey,
    sortDir,
  ]);

  const paginatedRows = useMemo(() => {
    if (!pagination || serverPagination) return processedRows;
    return processedRows.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage,
    );
  }, [processedRows, pagination, serverPagination, page, rowsPerPage]);

  // ---- Selección ----
  const selectedSet = useMemo(
    () => new Set<string | number>(selection?.selectedIds ?? []),
    [selection?.selectedIds],
  );
  const isSelectable = (row: T) => selection?.isSelectable?.(row) ?? true;
  const selectableVisibleIds = selection
    ? paginatedRows.filter(isSelectable).map((row) => row.id)
    : [];
  const selectedVisibleCount = selectableVisibleIds.filter((id) =>
    selectedSet.has(id),
  ).length;
  const allVisibleSelected =
    selectableVisibleIds.length > 0 &&
    selectedVisibleCount === selectableVisibleIds.length;
  const someVisibleSelected = selectedVisibleCount > 0 && !allVisibleSelected;

  const toggleAllVisible = () => {
    if (!selection) return;
    if (allVisibleSelected) {
      const visible = new Set(selectableVisibleIds);
      selection.onChange(selection.selectedIds.filter((id) => !visible.has(id)));
      return;
    }
    const toAdd = selectableVisibleIds.filter((id) => !selectedSet.has(id));
    selection.onChange([...selection.selectedIds, ...toAdd]);
  };

  const toggleRow = (row: T) => {
    if (!selection) return;
    if (selectedSet.has(row.id)) {
      selection.onChange(selection.selectedIds.filter((id) => id !== row.id));
    } else {
      selection.onChange([...selection.selectedIds, row.id]);
    }
  };

  // ---- Click de fila ----
  const handleRowClick = (
    event: React.MouseEvent<HTMLTableRowElement>,
    row: T,
  ) => {
    if (!onRowClick || isFromNestedInteractive(event)) return;
    onRowClick(row);
  };

  const handleRowKeyDown = (
    event: React.KeyboardEvent<HTMLTableRowElement>,
    row: T,
  ) => {
    if (!onRowClick || event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRowClick(row);
    }
  };

  const selectedCount = selection?.selectedIds.length ?? 0;
  const bodyEmptyMessage =
    loading && paginatedRows.length === 0 ? loadingMessage : emptyMessage;

  return (
    <Paper
      className="data-table"
      aria-busy={loading || undefined}
      sx={{
        minHeight: 600,
        maxHeight: 600,
        display: "flex",
        flexDirection: "column",
        ...(maxHeight ? { maxHeight } : {}),
      }}
    >
      {hasToolbar && (
        <Toolbar className="data-table__toolbar" variant="dense" disableGutters>
          {filterableFields.map((field) => (
            <FormControl
              key={String(field.key)}
              size="small"
              className="data-table__filter-select"
            >
              <div className="data-table__filter-select-inner">
                <p>Formato</p>
                <Select
                  value={filterValues[String(field.key)] ?? ""}
                  label={field.label}
                  onChange={(e) =>
                    handleFilter(String(field.key), e.target.value)
                  }
                >
                  <MenuItem value="">
                    <em>Todos</em>
                  </MenuItem>
                  {field.options.map((opt) => (
                    <MenuItem key={opt} value={opt}>
                      {opt}
                    </MenuItem>
                  ))}
                </Select>
              </div>
            </FormControl>
          ))}
          {serverFilters.map((filter) => (
            <ServerFilterSelect key={filter.key} filter={filter} />
          ))}
          {showSelectionCount && selectedCount > 0 && (
            <Typography
              component="output"
              variant="body2"
              className="data-table__selection-count"
            >
              {selectedCount === 1
                ? "1 seleccionado"
                : `${selectedCount} seleccionados`}
            </Typography>
          )}
          <Box sx={{ flex: 1 }} />
          {localSearch && !searchOpen && (
            <Tooltip title="Buscar" arrow>
              <IconButton
                size="small"
                className="data-table__search-btn"
                onClick={() => {
                  setSearchClosing(false);
                  setSearchOpen(true);
                }}
              >
                <Search
                  size={18}
                  strokeWidth={1.5}
                  color="var(--color-text-secondary)"
                />
              </IconButton>
            </Tooltip>
          )}
          {localSearch && searchOpen && (
            <TextField
              autoFocus
              size="small"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              onAnimationEnd={handleSearchAnimationEnd}
              className={`data-table__search${searchClosing ? " data-table__search--closing" : ""}`}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <IconButton
                    size="small"
                    onClick={handleSearchClose}
                    className="data-table__search-close"
                  >
                    <X size={16} strokeWidth={1.5} />
                  </IconButton>
                ),
              }}
            />
          )}
          {serverSearch && <ServerSearchField search={serverSearch} />}
          {toolbarActions && (
            <div className="data-table__toolbar-actions">{toolbarActions}</div>
          )}
        </Toolbar>
      )}
      {loading !== undefined && (
        <div className="data-table__progress">
          {loading && (
            <LinearProgress aria-label={loadingMessage} color="primary" />
          )}
        </div>
      )}
      {error && (
        <div className="data-table__error">
          <InlineAlert variant="danger" size="small" actions={errorAction}>
            {error}
          </InlineAlert>
        </div>
      )}
      <TableContainer
        className={`data-table__container${loading ? " data-table__container--loading" : ""}`}
        sx={{ flex: 1, overflow: "auto" }}
      >
        <Table stickyHeader={stickyHeader} size="small" aria-label={ariaLabel}>
          <TableHead>
            <TableRow>
              {selection && (
                <TableCell
                  padding="checkbox"
                  className="data-table__head-cell data-table__head-cell--checkbox"
                >
                  <Checkbox
                    size="small"
                    checked={allVisibleSelected}
                    indeterminate={someVisibleSelected}
                    disabled={selectableVisibleIds.length === 0}
                    onChange={toggleAllVisible}
                    className="data-table__checkbox"
                    inputProps={{
                      "aria-label": "Seleccionar todas las filas de la página",
                    }}
                  />
                </TableCell>
              )}
              {columns.map((col) => (
                <TableCell
                  key={String(col.key)}
                  align={col.align ?? "left"}
                  width={col.width}
                  className="data-table__head-cell"
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={sortKey === String(col.key)}
                      direction={
                        sortKey === String(col.key) && sortDir ? sortDir : "asc"
                      }
                      onClick={() => handleSort(String(col.key))}
                    >
                      {col.header}
                    </TableSortLabel>
                  ) : (
                    col.header
                  )}
                </TableCell>
              ))}
              {hasActions && (
                <TableCell
                  align="center"
                  className="data-table__head-cell"
                  width={120}
                >
                  Acciones
                </TableCell>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  align="center"
                  sx={{ minHeight: 600 }}
                >
                  <Typography
                    variant="body2"
                    sx={{ py: 4, color: "var(--color-text-secondary)" }}
                  >
                    {bodyEmptyMessage}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedRows.map((row) => {
                const selected = selectedSet.has(row.id);
                const rowClasses = [
                  "data-table__row",
                  onRowClick ? "data-table__row--clickable" : "",
                  selected ? "data-table__row--selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <TableRow
                    key={row.id}
                    hover
                    selected={selected}
                    className={rowClasses}
                    tabIndex={onRowClick ? 0 : undefined}
                    aria-description={
                      onRowClick ? getRowActionLabel?.(row) : undefined
                    }
                    onClick={
                      onRowClick ? (e) => handleRowClick(e, row) : undefined
                    }
                    onKeyDown={
                      onRowClick ? (e) => handleRowKeyDown(e, row) : undefined
                    }
                  >
                    {selection && (
                      <TableCell
                        padding="checkbox"
                        className="data-table__cell data-table__cell--checkbox"
                        data-row-click-ignore
                      >
                        <Checkbox
                          size="small"
                          checked={selected}
                          disabled={!isSelectable(row)}
                          onChange={() => toggleRow(row)}
                          className="data-table__checkbox"
                          inputProps={{
                            "aria-label":
                              selection.getRowLabel?.(row) ??
                              `Seleccionar fila ${row.id}`,
                          }}
                        />
                      </TableCell>
                    )}
                    {columns.map((col) => (
                      <TableCell
                        key={String(col.key)}
                        align={col.align ?? "left"}
                        className="data-table__cell"
                      >
                        {renderCellContent(col, row)}
                      </TableCell>
                    ))}
                    {hasActions && (
                      <TableCell
                        align="center"
                        className="data-table__cell data-table__cell--actions"
                        data-row-click-ignore
                      >
                        {actions.map((action) => (
                          <Tooltip key={action.label} title={action.label} arrow>
                            <span>
                              <IconButton
                                size="small"
                                color={action.color ?? "default"}
                                onClick={() => action.onClick(row)}
                                disabled={
                                  action.disabled ? action.disabled(row) : false
                                }
                                aria-label={action.label}
                              >
                                {action.icon}
                              </IconButton>
                            </span>
                          </Tooltip>
                        ))}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {pagination && (
        <TablePagination
          component="div"
          count={serverPagination?.total ?? processedRows.length}
          page={serverPagination?.page ?? page}
          onPageChange={(_, newPage) =>
            serverPagination
              ? serverPagination.onPageChange(newPage)
              : setPage(newPage)
          }
          rowsPerPage={serverPagination?.rowsPerPage ?? rowsPerPage}
          onRowsPerPageChange={(e) => {
            const value = Number.parseInt(e.target.value, 10);
            if (serverPagination) {
              serverPagination.onRowsPerPageChange(value);
              return;
            }
            setRowsPerPage(value);
            setPage(0);
          }}
          rowsPerPageOptions={rowsPerPageOptions}
          labelRowsPerPage="Filas por página:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} de ${count}`
          }
        />
      )}
    </Paper>
  );
}

export default DataTable;
