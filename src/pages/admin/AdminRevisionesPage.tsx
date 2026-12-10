import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCheck, Eye } from "lucide-react";
import Card from "../../components/Card/Card";
import DataTable from "../../components/DataTable/DataTable";
import type {
  ColumnDef,
  TableAction,
} from "../../components/DataTable/DataTable.types";
import FilterPanel from "../../components/Filter/FilterPanel";
import type { FilterField } from "../../components/Filter/FilterPanel.types";
import PromptDialog from "../../components/PromptDialog/PromptDialog";
import Button from "../../components/Button/Button";
import Tag from "../../components/Tag/Tag";
import ToastContainer from "../../components/Toast/ToastContainer";
import { useToast } from "../../hooks/useToast";
import { useAdminShell } from "../../hooks/useAdminShell";
import {
  useRevisionesOrdenes,
  useRevisionesPagos,
} from "../../hooks/useRevisiones";
import { useResolverRevision } from "../../hooks/useResolverRevision";
import {
  estadoOrdenVisual,
  estadoPagoVisual,
  motivoRevisionLabel,
} from "../../utils/estado.util";
import {
  formatCentavos,
  formatDateTime,
  formatPesos,
  shortId,
} from "../../utils/format.util";
import type {
  ResolucionRevision,
  RevisionEstadoFiltro,
  RevisionOrden,
  RevisionPago,
  TipoRevision,
} from "../../interfaces";
import { compraDetallePath } from "./admin-secciones";

const ICON = { size: 18, strokeWidth: 1.5 } as const;

const ESTADO_OPTIONS = [
  { value: "pendientes", label: "Pendientes" },
  { value: "resueltas", label: "Resueltas" },
];

function estadoFilter(
  id: string,
  value: RevisionEstadoFiltro,
  onChange: (v: string) => void,
): FilterField[] {
  return [
    {
      kind: "select",
      id,
      label: "Estado",
      value,
      options: ESTADO_OPTIONS,
      onChange,
      emptyOptionLabel: null,
    },
  ];
}

function resolucionTexto(r: ResolucionRevision | null): string {
  if (!r) return "Pendiente";
  return `${r.nota} (${r.admin.email}, ${formatDateTime(r.resueltaEn)})`;
}

function resolucionColumn<T>(): ColumnDef<T> {
  return {
    key: "resolucion",
    header: "Resolución",
    width: 260,
    truncateLines: 3,
    renderCell: (value) =>
      resolucionTexto((value as ResolucionRevision | null) ?? null),
    cellTitle: (value) =>
      value ? resolucionTexto(value as ResolucionRevision) : undefined,
  };
}

const PAGO_COLUMNS: ColumnDef<RevisionPago>[] = [
  {
    key: "id",
    header: "Pago",
    width: 100,
    renderCell: (value) => shortId(String(value)),
    cellTitle: (value) => String(value),
  },
  {
    key: "motivo",
    header: "Motivo",
    width: 220,
    truncateLines: 2,
    renderCell: (value) =>
      motivoRevisionLabel(typeof value === "string" ? value : null),
    cellTitle: (_value, row) =>
      row.payoutsPagadosAlReembolsar > 0
        ? `${row.payoutsPagadosAlReembolsar} payout(s) ya transferidos al reembolsar`
        : undefined,
  },
  {
    key: "estado",
    header: "Estado del pago",
    renderCell: (_value, row) => {
      const visual = estadoPagoVisual(row.estado);
      return (
        <Tag
          label={visual.label}
          variant={visual.variant}
          size="sm"
          title={row.mpStatus ?? undefined}
        />
      );
    },
  },
  {
    key: "montoCentavos",
    header: "Monto",
    align: "right",
    renderCell: (value) => formatCentavos(Number(value)),
  },
  {
    key: "comprador",
    header: "Comprador",
    truncateLines: 1,
    renderCell: (_value, row) => row.comprador.email,
    cellTitle: (_value, row) => `Diseñador: ${row.disenador.email}`,
  },
  {
    key: "actualizadoEn",
    header: "Actualizado",
    width: 140,
    renderCell: (value) =>
      formatDateTime(typeof value === "string" ? value : null),
  },
  resolucionColumn<RevisionPago>(),
];

const ORDEN_COLUMNS: ColumnDef<RevisionOrden>[] = [
  {
    key: "id",
    header: "Orden",
    width: 100,
    renderCell: (value) => shortId(String(value)),
    cellTitle: (value) => String(value),
  },
  {
    key: "motivo",
    header: "Motivo",
    width: 180,
    renderCell: (value) =>
      motivoRevisionLabel(typeof value === "string" ? value : null),
  },
  {
    key: "estado",
    header: "Estado de la orden",
    renderCell: (_value, row) => {
      const visual = estadoOrdenVisual(row.estado);
      return <Tag label={visual.label} variant={visual.variant} size="sm" />;
    },
  },
  {
    key: "precioAcordado",
    header: "Precio acordado",
    align: "right",
    renderCell: (value) => formatPesos(typeof value === "number" ? value : null),
  },
  {
    key: "fabricante",
    header: "Fabricante",
    truncateLines: 1,
    renderCell: (_value, row) => row.fabricante.email,
    cellTitle: (_value, row) => `Comprador: ${row.comprador.email}`,
  },
  {
    key: "revisionDesde",
    header: "En revisión desde",
    width: 140,
    renderCell: (value) =>
      formatDateTime(typeof value === "string" ? value : null),
  },
  resolucionColumn<RevisionOrden>(),
];

function AdminRevisionesPage() {
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();
  const { recargarResumen } = useAdminShell();
  const pagos = useRevisionesPagos();
  const ordenes = useRevisionesOrdenes();

  const { reload: reloadPagos } = pagos;
  const { reload: reloadOrdenes } = ordenes;
  const onResuelta = useCallback(
    (tipo: TipoRevision) => {
      if (tipo === "pago") reloadPagos();
      else reloadOrdenes();
      recargarResumen();
    },
    [reloadPagos, reloadOrdenes, recargarResumen],
  );
  const resolver = useResolverRevision(addToast, onResuelta);

  const pagoActions: TableAction<RevisionPago>[] = [
    {
      label: "Marcar revisado",
      icon: <CheckCheck {...ICON} />,
      color: "success",
      onClick: (row) => resolver.abrir("pago", row.id),
      disabled: (row) => row.resolucion !== null,
    },
    {
      label: "Ver compra",
      icon: <Eye {...ICON} />,
      color: "primary",
      onClick: (row) => navigate(compraDetallePath(row.compraId)),
    },
  ];

  const ordenActions: TableAction<RevisionOrden>[] = [
    {
      label: "Marcar revisado",
      icon: <CheckCheck {...ICON} />,
      color: "success",
      onClick: (row) => resolver.abrir("orden", row.id),
      disabled: (row) => row.resolucion !== null,
    },
    {
      label: "Ver compra",
      icon: <Eye {...ICON} />,
      color: "primary",
      onClick: (row) => navigate(compraDetallePath(row.compraId)),
    },
  ];

  const tipoLabel = resolver.objetivo?.tipo === "orden" ? "la orden" : "el pago";

  return (
    <>
      <Card as="section" variant="section" headingLevel={2} title="Pagos en revisión">
        <FilterPanel
          layout="bar"
          fields={estadoFilter("admin-revisiones-pagos-estado", pagos.estado, pagos.setEstado)}
          labels={{ heading: "Filtros de pagos en revisión" }}
        />
        <DataTable
          ariaLabel="Pagos en revisión"
          columns={PAGO_COLUMNS}
          rows={pagos.data?.data ?? []}
          actions={pagoActions}
          loading={pagos.loading}
          error={pagos.error}
          errorAction={
            <Button title="Reintentar" variant="outline" onClick={pagos.reload} />
          }
          emptyMessage={
            pagos.estado === "pendientes"
              ? "No hay pagos pendientes de revisión."
              : "No hay pagos revisados."
          }
          pagination
          serverPagination={{
            page: pagos.page,
            rowsPerPage: pagos.limit,
            total: pagos.data?.meta.total ?? 0,
            onPageChange: pagos.setPage,
            onRowsPerPageChange: pagos.setLimit,
          }}
        />
      </Card>

      <Card as="section" variant="section" headingLevel={2} title="Órdenes en revisión">
        <FilterPanel
          layout="bar"
          fields={estadoFilter("admin-revisiones-ordenes-estado", ordenes.estado, ordenes.setEstado)}
          labels={{ heading: "Filtros de órdenes en revisión" }}
        />
        <DataTable
          ariaLabel="Órdenes en revisión"
          columns={ORDEN_COLUMNS}
          rows={ordenes.data?.data ?? []}
          actions={ordenActions}
          loading={ordenes.loading}
          error={ordenes.error}
          errorAction={
            <Button title="Reintentar" variant="outline" onClick={ordenes.reload} />
          }
          emptyMessage={
            ordenes.estado === "pendientes"
              ? "No hay órdenes pendientes de revisión."
              : "No hay órdenes revisadas."
          }
          pagination
          serverPagination={{
            page: ordenes.page,
            rowsPerPage: ordenes.limit,
            total: ordenes.data?.meta.total ?? 0,
            onPageChange: ordenes.setPage,
            onRowsPerPageChange: ordenes.setLimit,
          }}
        />
      </Card>

      <PromptDialog
        open={resolver.abierto}
        title="Marcar como revisado"
        message={`Dejá una nota para auditoría sobre ${tipoLabel} ${shortId(resolver.objetivo?.id)}. Marcarlo como revisado no mueve fondos ni cambia su estado.`}
        fieldLabel="Nota de revisión"
        fieldName="revision-nota"
        placeholder="Qué se verificó y qué se decidió"
        value={resolver.nota}
        onChange={resolver.handleNotaChange}
        maxLength={resolver.maxLength}
        error={resolver.notaError}
        confirmLabel="Marcar revisado"
        cancelLabel="Volver"
        variant="info"
        loading={resolver.loading}
        confirmDisabled={resolver.invalido}
        onConfirm={resolver.enviar}
        onCancel={resolver.cerrar}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

export default AdminRevisionesPage;
