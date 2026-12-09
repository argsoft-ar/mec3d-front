import { useNavigate } from "react-router-dom";
import { Eraser } from "lucide-react";
import DataTable from "../../components/DataTable/DataTable";
import type { ColumnDef } from "../../components/DataTable/DataTable.types";
import Button from "../../components/Button/Button";
import FormField from "../../components/Form/FormField";
import MaterialTag from "../../components/MaterialTag/MaterialTag";
import MaterialTagList from "../../components/MaterialTag/MaterialTagList";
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
import type { MaterialTagListItem } from "../../components/MaterialTag/MaterialTagList.types";
import { compraDetallePath } from "./admin-secciones";

function renderEstados(row: CompraAdmin) {
  const compra = estadoCompraVisual(row.estado);
  const items: MaterialTagListItem[] = [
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
    <MaterialTagList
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
      <MaterialTag label={tipoCompraLabel(row.tipo)} variant="neutral" size="sm" />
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

  return (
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
      serverSearch={{
        value: compras.q,
        onChange: compras.setQ,
        placeholder: "Buscar por email, diseñador o diseño",
        ariaLabel: "Buscar compras",
      }}
      serverFilters={[
        {
          key: "admin-compras-estado",
          label: "Estado",
          value: compras.estado,
          options: ESTADO_COMPRA_OPTIONS,
          onChange: compras.setEstado,
        },
        {
          key: "admin-compras-tipo",
          label: "Tipo",
          value: compras.tipo,
          options: TIPO_COMPRA_OPTIONS,
          onChange: compras.setTipo,
        },
      ]}
      toolbarActions={
        <>
          <FormField
            label="Desde"
            name="admin-compras-desde"
            type="date"
            value={compras.desde}
            max={compras.hasta || undefined}
            onChange={(e) => compras.setDesde(e.target.value)}
          />
          <FormField
            label="Hasta"
            name="admin-compras-hasta"
            type="date"
            value={compras.hasta}
            min={compras.desde || undefined}
            onChange={(e) => compras.setHasta(e.target.value)}
            error={compras.rangoError}
          />
          <Button
            title="Limpiar filtros"
            variant="ghost"
            size="sm"
            icon={<Eraser size={16} strokeWidth={2} />}
            disabled={!compras.hayFiltros}
            onClick={compras.limpiarFiltros}
          />
        </>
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
  );
}

export default AdminComprasPage;
