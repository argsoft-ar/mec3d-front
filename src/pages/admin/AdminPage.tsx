import { useCallback, useEffect, useMemo, useState } from "react";
import type React from "react";
import { BadgeCheck, RefreshCw, Scale } from "lucide-react";
import ButtonGroup from "../../components/ButtonGroup/ButtonGroup";
import Card from "../../components/Card/Card";
import DataTable from "../../components/DataTable/DataTable";
import type {
  ColumnDef,
  TableAction,
} from "../../components/DataTable/DataTable.types";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import PromptDialog from "../../components/PromptDialog/PromptDialog";
import FilterPanel from "../../components/Filter/FilterPanel";
import type { FilterField } from "../../components/Filter/FilterPanel.types";
import FormField from "../../components/Form/FormField";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Tag from "../../components/Tag/Tag";
import TagList from "../../components/Tag/TagList";
import type { TagListItem } from "../../components/Tag/TagList.types";
import ToastContainer from "../../components/Toast/ToastContainer";
import PageLoader from "../../components/PageLoader/PageLoader";
import { useToast } from "../../hooks/useToast";
import { useAdminPaginated } from "../../hooks/useAdminPaginated";
import { useMarcarPayoutPagado } from "../../hooks/useMarcarPayoutPagado";
import { useResolverDisputa } from "../../hooks/useResolverDisputa";
import { useReintentarReembolsos } from "../../hooks/useReintentarReembolsos";
import { adminService } from "../../services/admin.service";
import { marcarAdminDenegado } from "../../utils/admin-access.util";
import {
  estadoOrdenVisual,
  resolucionDisputaLabel,
  tipoMovimientoLabel,
} from "../../utils/estado.util";
import { formatCentavos, formatDateTime } from "../../utils/format.util";
import { MAX_MOTIVO_DISPUTA } from "../../interfaces";
import type {
  AdminListParams,
  DisputaEstadoFiltro,
  DisputaFila,
  EstadoOrdenFabricacion,
  PayoutPendiente,
  ResolucionDisputa,
  TipoMovimiento,
} from "../../interfaces";
import type { SelectOption } from "../../types";

const PAYOUTS_ERROR = "No se pudieron cargar los payouts pendientes";
const DISPUTAS_ERROR = "No se pudieron cargar las disputas";

const RESOLUCION_OPTIONS: SelectOption[] = (
  ["liberar_fabricante", "reembolsar_comprador"] as ResolucionDisputa[]
).map((value) => ({ value, label: resolucionDisputaLabel(value) }));

const ESTADO_DISPUTA_OPTIONS: SelectOption[] = [
  { value: "abiertas", label: "Abiertas" },
  { value: "resueltas", label: "Resueltas" },
];

function esEstadoDisputa(value: string): value is DisputaEstadoFiltro {
  return value === "abiertas" || value === "resueltas";
}

function renderEstadoCobro(row: PayoutPendiente): React.ReactNode {
  if (row.pagable) {
    return <Tag label="Pagable" variant="success" size="sm" />;
  }
  const items: TagListItem[] = [];
  if (row.enRetencion && row.liberableDesde) {
    items.push({
      label: `En retención hasta ${formatDateTime(row.liberableDesde)}`,
      variant: "warning",
    });
  }
  if (row.cuentaEnCooldown && row.cuentaHabilitadaDesde) {
    items.push({
      label: `Cuenta en cooldown hasta ${formatDateTime(row.cuentaHabilitadaDesde)}`,
      variant: "warning",
    });
  }
  if (!row.usuario.cuentaMercadopago) {
    items.push({ label: "Sin cuenta configurada", variant: "danger" });
  }
  return <TagList items={items} size="sm" direction="column" />;
}

/** Celda "Resolución": etiqueta de la resolución (+ nota del admin) o "Pendiente". */
function renderResolucion(value: unknown, row: DisputaFila): string {
  if (typeof value !== "string") return "Pendiente";
  const resolucion = resolucionDisputaLabel(value as ResolucionDisputa);
  return row.nota ? `${resolucion}: ${row.nota}` : resolucion;
}

const PAYOUT_COLUMNS: ColumnDef<PayoutPendiente>[] = [
  {
    key: "vendedor",
    header: "Vendedor",
    renderCell: (_value, row) => row.usuario.email,
  },
  {
    key: "cuenta",
    header: "Cuenta de cobro",
    renderCell: (_value, row) => row.usuario.cuentaMercadopago ?? "—",
  },
  {
    key: "tipo",
    header: "Tipo",
    renderCell: (value) => tipoMovimientoLabel(value as TipoMovimiento),
  },
  {
    key: "montoCentavos",
    header: "Monto",
    align: "right",
    renderCell: (value) => formatCentavos(Number(value)),
  },
  {
    key: "pagable",
    header: "Estado de cobro",
    width: 320,
    renderCell: (_value, row) => renderEstadoCobro(row),
  },
];

const DISPUTA_COLUMNS: ColumnDef<DisputaFila>[] = [
  {
    key: "ordenId",
    header: "Orden",
    width: 110,
    renderCell: (value) => String(value).slice(0, 8),
  },
  {
    key: "montoCentavos",
    header: "Monto",
    align: "right",
    renderCell: (value) =>
      typeof value === "number" ? formatCentavos(value) : "—",
  },
  {
    key: "estadoOrden",
    header: "Estado",
    renderCell: (value) => {
      const visual = estadoOrdenVisual(value as EstadoOrdenFabricacion);
      return (
        <Tag label={visual.label} variant={visual.variant} size="sm" />
      );
    },
  },
  {
    key: "motivo",
    header: "Motivo",
    width: 320,
    truncateLines: 3,
    renderCell: (value) => (typeof value === "string" ? value : "—"),
  },
  {
    key: "abiertaEn",
    header: "Abierta",
    width: 150,
    renderCell: (value) =>
      formatDateTime(typeof value === "string" ? value : null),
  },
  {
    key: "resolucion",
    header: "Resolución",
    width: 260,
    truncateLines: 3,
    renderCell: (value, row) => renderResolucion(value, row),
    cellTitle: (value, row) =>
      typeof value === "string" ? (row.nota ?? undefined) : undefined,
  },
];

function AdminPage() {
  const { toasts, addToast, removeToast } = useToast();
  const [estadoDisputa, setEstadoDisputa] =
    useState<DisputaEstadoFiltro>("abiertas");

  const fetchPayouts = useCallback(
    (params: AdminListParams) => adminService.listarPayoutsPendientes(params),
    [],
  );
  const fetchDisputas = useCallback(
    (params: AdminListParams) =>
      adminService.listarDisputas(params, estadoDisputa),
    [estadoDisputa],
  );

  const payouts = useAdminPaginated(fetchPayouts, "payouts", PAYOUTS_ERROR);
  const disputas = useAdminPaginated(
    fetchDisputas,
    `disputas:${estadoDisputa}`,
    DISPUTAS_ERROR,
  );

  const marcar = useMarcarPayoutPagado(addToast, payouts.reload);
  const resolver = useResolverDisputa(addToast, disputas.reload);
  const reintentar = useReintentarReembolsos(addToast);

  const forbidden = payouts.forbidden || disputas.forbidden;
  useEffect(() => {
    if (forbidden) marcarAdminDenegado();
  }, [forbidden]);

  const disputaRows = useMemo<DisputaFila[]>(
    () => (disputas.data?.data ?? []).map((d) => ({ ...d, id: d.ordenId })),
    [disputas.data],
  );

  const payoutActions: TableAction<PayoutPendiente>[] = [
    {
      label: "Marcar pagado",
      icon: <BadgeCheck size={18} strokeWidth={1.5} />,
      color: "success",
      onClick: marcar.abrir,
      disabled: (row) => !row.pagable,
    },
  ];

  const disputaActions: TableAction<DisputaFila>[] = [
    {
      label: "Resolver disputa",
      icon: <Scale size={18} strokeWidth={1.5} />,
      color: "primary",
      onClick: resolver.abrir,
      disabled: (row) => row.resolucion !== null,
    },
  ];

  const disputaFilterFields: FilterField[] = [
    {
      kind: "select",
      id: "admin-disputas-estado",
      label: "Estado",
      value: estadoDisputa,
      options: ESTADO_DISPUTA_OPTIONS,
      emptyOptionLabel: null,
      onChange: (value) => {
        setEstadoDisputa(esEstadoDisputa(value) ? value : "abiertas");
        disputas.resetPage();
      },
    },
  ];

  function renderContent() {
    if (forbidden) {
      return (
        <InlineAlert variant="danger">
          Tu cuenta no tiene permisos de administrador.
        </InlineAlert>
      );
    }
    if (!payouts.data && !disputas.data && !payouts.error && !disputas.error) {
      return <PageLoader label="Cargando panel..." />;
    }

    return (
      <>
        <Card
          as="section"
          variant="section"
          headingLevel={2}
          title="Payouts pendientes"
        >
          <DataTable
            columns={PAYOUT_COLUMNS}
            rows={payouts.data?.data ?? []}
            actions={payoutActions}
            loading={payouts.loading}
            error={payouts.error}
            pagination
            emptyMessage="No hay payouts pendientes."
            serverPagination={{
              page: payouts.page,
              rowsPerPage: payouts.limit,
              total: payouts.data?.meta.total ?? 0,
              onPageChange: payouts.setPage,
              onRowsPerPageChange: payouts.setLimit,
            }}
          />
        </Card>

        <Card as="section" variant="section" headingLevel={2} title="Disputas">
          <FilterPanel
            layout="bar"
            fields={disputaFilterFields}
            labels={{ heading: "Filtros de disputas" }}
          />
          <DataTable
            columns={DISPUTA_COLUMNS}
            rows={disputaRows}
            actions={disputaActions}
            loading={disputas.loading}
            error={disputas.error}
            pagination
            emptyMessage={
              estadoDisputa === "abiertas"
                ? "No hay disputas abiertas."
                : "No hay disputas resueltas."
            }
            serverPagination={{
              page: disputas.page,
              rowsPerPage: disputas.limit,
              total: disputas.data?.meta.total ?? 0,
              onPageChange: disputas.setPage,
              onRowsPerPageChange: disputas.setLimit,
            }}
          />
        </Card>
      </>
    );
  }

  // Breadcrumb/Header/Layout los pone AdminLayout (subsección de /admin/*).
  return (
    <>
      {!forbidden && (
        <ButtonGroup
          align="end"
          items={[
            {
              key: "reintentar-reembolsos",
              title: "Reintentar reembolsos pendientes",
              variant: "outline",
              icon: <RefreshCw size={16} strokeWidth={2} />,
              loading: reintentar.loading,
              onClick: reintentar.ejecutar,
            },
          ]}
        />
      )}
      {renderContent()}

      <ConfirmDialog
        open={marcar.abierto}
        title="Marcar payout como pagado"
        message="Confirmá que ya transferiste el monto al vendedor e ingresá la referencia de la transferencia."
        details={
          marcar.payout
            ? [
                { label: "Vendedor", value: marcar.payout.usuario.email },
                {
                  label: "Cuenta",
                  value: marcar.payout.usuario.cuentaMercadopago ?? "—",
                },
                {
                  label: "Monto",
                  value: formatCentavos(marcar.payout.montoCentavos),
                },
              ]
            : undefined
        }
        confirmLabel="Marcar pagado"
        cancelLabel="Volver"
        variant="info"
        loading={marcar.loading}
        confirmDisabled={marcar.invalido}
        onConfirm={marcar.enviar}
        onCancel={marcar.cerrar}
      >
        <FormField
          label="Referencia de la transferencia"
          name="payout-referencia"
          type="text"
          value={marcar.referencia}
          onChange={marcar.handleReferenciaChange}
          placeholder="Ej: ID de operación"
          maxLength={marcar.maxLength}
          error={marcar.error}
          required
          fullWidth
          autoComplete="off"
        />
      </ConfirmDialog>

      <PromptDialog
        open={resolver.abierto}
        title="Resolver disputa"
        message="Elegí cómo se resuelve y dejá una nota para auditoría. La resolución mueve fondos y no se puede cambiar después."
        fieldLabel="Nota de resolución"
        fieldName="disputa-nota"
        placeholder="Explicá el criterio de la resolución"
        value={resolver.nota}
        onChange={resolver.handleNotaChange}
        maxLength={MAX_MOTIVO_DISPUTA}
        error={resolver.notaError}
        confirmLabel="Resolver"
        cancelLabel="Volver"
        variant="warning"
        loading={resolver.loading}
        confirmDisabled={resolver.invalido}
        onConfirm={resolver.enviar}
        onCancel={resolver.cerrar}
      >
        <FormField
          label="Resolución"
          name="disputa-resolucion"
          type="select"
          value={resolver.resolucion}
          onChange={resolver.handleResolucionChange}
          placeholder="Seleccioná una resolución"
          options={RESOLUCION_OPTIONS}
          required
          fullWidth
        />
      </PromptDialog>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

export default AdminPage;
