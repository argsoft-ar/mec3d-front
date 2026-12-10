import { useNavigate } from "react-router-dom";
import DataTable from "../../components/DataTable/DataTable";
import type { ColumnDef } from "../../components/DataTable/DataTable.types";
import Button from "../../components/Button/Button";
import FilterPanel from "../../components/Filter/FilterPanel";
import type { FilterField } from "../../components/Filter/FilterPanel.types";
import Tag from "../../components/Tag/Tag";
import TagList from "../../components/Tag/TagList";
import { useAdminCompras } from "../../hooks/useAdminCompras";
import {
  ESTADO_COMPRA_OPTIONS,
  TIPO_COMPRA_OPTIONS,
  estadoCompraVisual,
  estadoOrdenVisual,
  estadoPagoVisual,
  tipoCompraLabel,
} from "../../utils/estado.util";
import { formatCentavos, formatDateTime, shortId } from "../../utils/format.util";
import type { CompraAdmin } from "../../interfaces";
import type { TagListItem } from "../../components/Tag/TagList.types";
import { compraDetallePath } from "./admin-secciones";

function renderEstados(row: CompraAdmin) {
  const compra = estadoCompraVisual(row.estado);
  const items: TagListItem[] = [
    { label: compra.label, variant: compra.variant, title: "Estado de la compra" },
  ];
  if (row.ultimoPago) {
    const pago = estadoPagoVisual(row.ultimoPago.estado);
    items.push({
      label: `Pago: ${pago.label}`,
      variant: pago.variant,
      title: `Último pago ${row.ultimoPago.id}`,
    });
  }
  if (row.ordenActiva) {
    const orden = estadoOrdenVisual(row.ordenActiva.estado);
    items.push({
      label: `Orden: ${orden.label}`,
      variant: orden.variant,
      title: `Fabricante: ${row.ordenActiva.fabricante.email}`,
    });
  }
  return (
    <TagList
      items={items}
      size="sm"
      direction="column"
      ariaLabel="Estado de la compra"
    />
  );
}

const COLUMNS: ColumnDef<CompraAdmin>[] = [
  {
    key: "id",
    header: "Compra",
    width: 100,
    renderCell: (value) => shortId(String(value)),
    cellTitle: (value) => String(value),
  },
  {
    key: "fecha",
    header: "Fecha",
    width: 140,
    renderCell: (value) =>
      formatDateTime(typeof value === "string" ? value : null),
  },
  {
    key: "tipo",
    header: "Tipo",
    renderCell: (_value, row) => (
      <Tag label={tipoCompraLabel(row.tipo)} variant="neutral" size="sm" />
    ),
  },
  {
    key: "diseno",
    header: "Diseño",
    width: 220,
    truncateLines: 2,
    renderCell: (_value, row) => row.diseno.titulo,
    cellTitle: (_value, row) => row.diseno.titulo,
  },
  {
    key: "comprador",
    header: "Comprador",
    truncateLines: 1,
    renderCell: (_value, row) => row.comprador.email,
    cellTitle: (_value, row) => row.comprador.email,
  },
  {
    key: "disenador",
    header: "Diseñador",
    truncateLines: 1,
    renderCell: (_value, row) =>
      row.disenador.username
        ? `@${row.disenador.username}`
        : row.disenador.email,
    cellTitle: (_value, row) => row.disenador.email,
  },
  {
    key: "montoCentavos",
    header: "Monto",
    align: "right",
    renderCell: (value) =>
      typeof value === "number" ? formatCentavos(value) : "—",
  },
  {
    key: "estado",
    header: "Estado",
    width: 220,
    renderCell: (_value, row) => renderEstados(row),
  },
];

function AdminComprasPage() {
  const navigate = useNavigate();
  const compras = useAdminCompras();

  const filterFields: FilterField[] = [
    {
      kind: "search",
      id: "admin-compras-q",
      label: "Buscar",
      placeholder: "Buscar por email, diseñador o diseño",
      value: compras.q,
      onChange: compras.setQ,
      clearable: true,
    },
    {
      kind: "select",
      id: "admin-compras-estado",
      label: "Estado",
      value: compras.estado,
      options: ESTADO_COMPRA_OPTIONS,
      onChange: compras.setEstado,
    },
    {
      kind: "select",
      id: "admin-compras-tipo",
      label: "Tipo",
      value: compras.tipo,
      options: TIPO_COMPRA_OPTIONS,
      onChange: compras.setTipo,
    },
    {
      kind: "date-range",
      id: "admin-compras-fecha",
      from: { label: "Desde", value: compras.desde, onChange: compras.setDesde },
      to: { label: "Hasta", value: compras.hasta, onChange: compras.setHasta },
      error: compras.rangoError,
    },
  ];

  return (
    <>
      <FilterPanel
        layout="bar"
        fields={filterFields}
        labels={{ heading: "Filtros de compras" }}
        onReset={compras.limpiarFiltros}
        hasActiveFilters={compras.hayFiltros}
      />
      <DataTable
        ariaLabel="Compras"
        columns={COLUMNS}
        rows={compras.data?.data ?? []}
        loading={compras.loading}
        loadingMessage="Cargando compras..."
        error={compras.error}
        errorAction={
          <Button title="Reintentar" variant="outline" onClick={compras.reload} />
        }
        emptyMessage={
          compras.hayFiltros
            ? "No hay compras que coincidan con los filtros."
            : "Todavía no hay compras."
        }
        onRowClick={(row) => navigate(compraDetallePath(row.id))}
        getRowActionLabel={(row) => `Ver detalle de la compra ${shortId(row.id)}`}
        pagination
        serverPagination={{
          page: compras.page,
          rowsPerPage: compras.limit,
          total: compras.data?.meta.total ?? 0,
          onPageChange: compras.setPage,
          onRowsPerPageChange: compras.setLimit,
        }}
      />
    </>
  );
}

export default AdminComprasPage;
