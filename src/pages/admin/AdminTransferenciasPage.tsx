import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, ListChecks, Send, UserSearch, X } from "lucide-react";
import Card from "../../components/Card/Card";
import DataTable from "../../components/DataTable/DataTable";
import type {
  ColumnDef,
  TableAction,
} from "../../components/DataTable/DataTable.types";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import FilterPanel from "../../components/Filter/FilterPanel";
import type { FilterField } from "../../components/Filter/FilterPanel.types";
import FormField from "../../components/Form/FormField";
import Button from "../../components/Button/Button";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Tag from "../../components/Tag/Tag";
import TagList from "../../components/Tag/TagList";
import SpecGrid from "../../components/SpecGrid/SpecGrid";
import ToastContainer from "../../components/Toast/ToastContainer";
import type { TagListItem } from "../../components/Tag/TagList.types";
import { useToast } from "../../hooks/useToast";
import { useAdminShell } from "../../hooks/useAdminShell";
import { usePayoutsPorVendedor } from "../../hooks/usePayoutsPorVendedor";
import { useHistorialPayouts } from "../../hooks/useHistorialPayouts";
import { usePagarLote, validarSeleccionLote } from "../../hooks/usePagarLote";
import {
  motivoNoPagableLabel,
  tipoMovimientoLabel,
} from "../../utils/estado.util";
import {
  formatCentavos,
  formatDateTime,
  shortId,
} from "../../utils/format.util";
import { MAX_MOVIMIENTOS_LOTE } from "../../interfaces";
import type {
  MovimientoPendienteVendedor,
  PayoutHistorial,
  PayoutsPorVendedorFila,
} from "../../interfaces";
import { compraDetallePath } from "./admin-secciones";

const ICON = { size: 18, strokeWidth: 1.5 } as const;

function nombreVendedor(usuario: { email: string; username: string | null }) {
  return usuario.username ? `@${usuario.username}` : usuario.email;
}

function renderEstadoCuenta(row: PayoutsPorVendedorFila) {
  const items: TagListItem[] = [];
  if (!row.usuario.cuentaMercadopago) {
    items.push({ label: "Sin cuenta configurada", variant: "danger" });
  } else if (row.cuentaEnCooldown) {
    items.push({
      label: `Cooldown hasta ${formatDateTime(row.cuentaHabilitadaDesde)}`,
      variant: "warning",
    });
  } else {
    items.push({ label: "Cuenta habilitada", variant: "success" });
  }
  if (row.movimientosPagables.length > 0) {
    items.push({
      label: `${row.movimientosPagables.length} pagables`,
      variant: "info",
    });
  }
  return (
    <TagList
      items={items}
      size="sm"
      direction="column"
      ariaLabel="Estado de la cuenta de cobro"
    />
  );
}

const VENDEDOR_COLUMNS: ColumnDef<PayoutsPorVendedorFila>[] = [
  {
    key: "usuario",
    header: "Vendedor",
    truncateLines: 1,
    renderCell: (_value, row) => nombreVendedor(row.usuario),
    cellTitle: (_value, row) => row.usuario.email,
  },
  {
    key: "cuenta",
    header: "Cuenta destino",
    truncateLines: 1,
    renderCell: (_value, row) => row.usuario.cuentaMercadopago ?? "—",
  },
  { key: "cantidad", header: "Movimientos", align: "right" },
  {
    key: "totalCentavos",
    header: "Pendiente",
    align: "right",
    renderCell: (value) => formatCentavos(Number(value)),
  },
  {
    key: "pagableCentavos",
    header: "Pagable ahora",
    align: "right",
    renderCell: (value) => formatCentavos(Number(value)),
  },
  {
    key: "estadoCuenta",
    header: "Estado",
    width: 230,
    renderCell: (_value, row) => renderEstadoCuenta(row),
  },
];

const MOVIMIENTO_COLUMNS: ColumnDef<MovimientoPendienteVendedor>[] = [
  {
    key: "tipo",
    header: "Tipo",
    renderCell: (_value, row) => tipoMovimientoLabel(row.tipo),
  },
  {
    key: "compraId",
    header: "Compra",
    width: 100,
    renderCell: (value) => shortId(String(value)),
    cellTitle: (value) => String(value),
  },
  {
    key: "liberadoEn",
    header: "Liberado",
    width: 140,
    renderCell: (value) =>
      formatDateTime(typeof value === "string" ? value : null),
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
    width: 240,
    renderCell: (_value, row) => {
      if (row.pagable) {
        return <Tag label="Pagable" variant="success" size="sm" />;
      }
      const items: TagListItem[] = row.motivos.map((m) => ({
        label:
          m === "en_retencion" && row.liberableDesde
            ? `En retención hasta ${formatDateTime(row.liberableDesde)}`
            : motivoNoPagableLabel(m),
        variant: m === "cuenta_no_configurada" ? "danger" : "warning",
        key: m,
      }));
      return (
        <TagList
          items={items}
          size="sm"
          direction="column"
          ariaLabel="Motivos por los que no se puede pagar"
        />
      );
    },
  },
];

const HISTORIAL_COLUMNS: ColumnDef<PayoutHistorial>[] = [
  {
    key: "pagadoEn",
    header: "Pagado",
    width: 140,
    renderCell: (value) =>
      formatDateTime(typeof value === "string" ? value : null),
  },
  {
    key: "vendedor",
    header: "Vendedor",
    truncateLines: 1,
    renderCell: (_value, row) => nombreVendedor(row.vendedor),
    cellTitle: (_value, row) => row.vendedor.email,
  },
  {
    key: "tipo",
    header: "Tipo",
    renderCell: (_value, row) => tipoMovimientoLabel(row.tipo),
  },
  {
    key: "montoCentavos",
    header: "Monto",
    align: "right",
    renderCell: (value) => formatCentavos(Number(value)),
  },
  { key: "referencia", header: "Referencia", width: 200, truncateLines: 2 },
  { key: "destino", header: "Cuenta destino", truncateLines: 1 },
  {
    key: "loteId",
    header: "Lote",
    width: 100,
    renderCell: (value) =>
      typeof value === "string" ? shortId(value) : "Individual",
    cellTitle: (value) => (typeof value === "string" ? value : undefined),
  },
  {
    key: "admin",
    header: "Registró",
    truncateLines: 1,
    renderCell: (_value, row) => row.admin?.email ?? "—",
    cellTitle: (_value, row) => row.admin?.email,
  },
];

interface SeleccionLote {
  vendedorId: string;
  ids: string[];
}

function AdminTransferenciasPage() {
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();
  const { recargarResumen } = useAdminShell();
  const vendedores = usePayoutsPorVendedor();
  const historial = useHistorialPayouts();

  const [vendedorActivoId, setVendedorActivoId] = useState<string | null>(null);
  const [seleccion, setSeleccion] = useState<SeleccionLote | null>(null);

  const vendedorActivo = useMemo(
    () => vendedores.filas.find((v) => v.id === vendedorActivoId) ?? null,
    [vendedores.filas, vendedorActivoId],
  );

  // Solo cuenta la selección del vendedor activo y sobre movimientos que siguen siendo pagables.
  const selectedIds = useMemo(() => {
    if (!vendedorActivo || seleccion?.vendedorId !== vendedorActivo.id) return [];
    const pagables = new Set(vendedorActivo.movimientosPagables);
    return seleccion.ids.filter((id) => pagables.has(id));
  }, [vendedorActivo, seleccion]);

  const seleccionError =
    selectedIds.length > MAX_MOVIMIENTOS_LOTE
      ? validarSeleccionLote(selectedIds.length)
      : undefined;

  const { reload: reloadVendedores } = vendedores;
  const { reload: reloadHistorial } = historial;
  const onLoteDone = useCallback(() => {
    setSeleccion(null);
    reloadVendedores();
    reloadHistorial();
    recargarResumen();
  }, [reloadVendedores, reloadHistorial, recargarResumen]);

  const lote = usePagarLote(addToast, onLoteDone);

  const elegirVendedor = useCallback((row: PayoutsPorVendedorFila) => {
    setVendedorActivoId(row.id);
    setSeleccion(null);
  }, []);

  const vendedorActions: TableAction<PayoutsPorVendedorFila>[] = [
    {
      label: "Ver movimientos",
      icon: <Eye {...ICON} />,
      color: "primary",
      onClick: elegirVendedor,
    },
    {
      label: "Ver historial del vendedor",
      icon: <UserSearch {...ICON} />,
      color: "default",
      onClick: (row) => historial.setVendedor(row.usuario),
    },
  ];

  const historialActions: TableAction<PayoutHistorial>[] = [
    {
      label: "Filtrar por este vendedor",
      icon: <UserSearch {...ICON} />,
      color: "default",
      onClick: (row) => historial.setVendedor(row.vendedor),
    },
  ];

  const movimientoActions: TableAction<MovimientoPendienteVendedor>[] = [
    {
      label: "Ver compra",
      icon: <Eye {...ICON} />,
      color: "primary",
      onClick: (row) => navigate(compraDetallePath(row.compraId)),
    },
  ];

  const historialFilterFields: FilterField[] = [
    {
      kind: "search",
      id: "admin-historial-referencia",
      label: "Referencia",
      placeholder: "Buscar por referencia",
      value: historial.referencia,
      onChange: historial.setReferencia,
      clearable: true,
    },
    {
      kind: "date-range",
      id: "admin-historial-pagado",
      from: {
        label: "Pagado desde",
        value: historial.desde,
        onChange: historial.setDesde,
      },
      to: {
        label: "Pagado hasta",
        value: historial.hasta,
        onChange: historial.setHasta,
      },
      error: historial.rangoError,
    },
  ];

  // El filtro por vendedor tiene su propio "Quitar filtro"; acá solo se limpian los de la barra.
  function limpiarFiltrosHistorial() {
    historial.setReferencia("");
    historial.setDesde("");
    historial.setHasta("");
  }

  function seleccionarPagables() {
    if (!vendedorActivo) return;
    setSeleccion({
      vendedorId: vendedorActivo.id,
      ids: vendedorActivo.movimientosPagables.slice(0, MAX_MOVIMIENTOS_LOTE),
    });
  }

  function abrirLote() {
    if (!vendedorActivo || selectedIds.length === 0 || seleccionError) return;
    lote.abrir(vendedorActivo, selectedIds);
  }

  function renderVendedorActivo() {
    if (!vendedorActivo) {
      return (
        <InlineAlert variant="info" size="small">
          Elegí un vendedor de la tabla para ver sus movimientos y registrar una
          transferencia por lote. Un lote cubre a un solo vendedor.
        </InlineAlert>
      );
    }
    const v = vendedorActivo;
    const cuentaBloqueada = !v.usuario.cuentaMercadopago || v.cuentaEnCooldown;
    const sufijoLimiteLote =
      v.movimientosPagables.length > MAX_MOVIMIENTOS_LOTE
        ? ` (primeros ${MAX_MOVIMIENTOS_LOTE})`
        : "";
    return (
      <Card
        as="article"
        variant="bordered"
        headingLevel={3}
        title={`Movimientos de ${nombreVendedor(v.usuario)}`}
        disableHover
        actions={
          <Button
            title="Cerrar"
            variant="ghost"
            size="sm"
            icon={<X size={16} strokeWidth={2} />}
            onClick={() => setVendedorActivoId(null)}
          />
        }
      >
        <SpecGrid
          size="large"
          variant="flat"
          items={[
            { label: "Email", value: v.usuario.email },
            { label: "Cuenta destino", value: v.usuario.cuentaMercadopago ?? "" },
            {
              label: "Cuenta habilitada desde",
              value: v.cuentaEnCooldown ? formatDateTime(v.cuentaHabilitadaDesde) : "Habilitada",
            },
            { label: "Pendiente total", value: formatCentavos(v.totalCentavos) },
            { label: "Pagable ahora", value: formatCentavos(v.pagableCentavos) },
            {
              label: "Movimientos pagables",
              value: `${v.movimientosPagables.length} de ${v.cantidad}`,
            },
          ]}
        />
        {cuentaBloqueada && (
          <InlineAlert variant="warning" size="small">
            {v.usuario.cuentaMercadopago
              ? `La cuenta cambió hace menos de 24 h: se podrá pagar desde ${formatDateTime(v.cuentaHabilitadaDesde)}.`
              : "El vendedor no configuró una cuenta de Mercado Pago: no se le puede transferir."}
          </InlineAlert>
        )}
        {v.movimientosPagables.length > MAX_MOVIMIENTOS_LOTE && (
          <InlineAlert variant="info" size="small">
            {`Tiene ${v.movimientosPagables.length} movimientos pagables y un lote admite hasta ${MAX_MOVIMIENTOS_LOTE}. Registrá una transferencia por cada grupo de hasta ${MAX_MOVIMIENTOS_LOTE}, cada una con su referencia.`}
          </InlineAlert>
        )}
        {seleccionError && (
          <InlineAlert variant="danger" size="small">
            {seleccionError}
          </InlineAlert>
        )}
        <DataTable
          ariaLabel={`Movimientos pendientes de ${nombreVendedor(v.usuario)}`}
          columns={MOVIMIENTO_COLUMNS}
          rows={v.movimientos}
          actions={movimientoActions}
          pagination
          rowsPerPageOptions={[10, 25, 50, 100]}
          emptyMessage="El vendedor no tiene movimientos pendientes."
          selection={{
            selectedIds,
            onChange: (ids) =>
              setSeleccion({ vendedorId: v.id, ids: ids.map(String) }),
            isSelectable: (row) => row.pagable,
            getRowLabel: (row) =>
              `Seleccionar ${tipoMovimientoLabel(row.tipo)} de ${formatCentavos(row.montoCentavos)}`,
          }}
          toolbarActions={
            <>
              <Button
                title={`Seleccionar pagables${sufijoLimiteLote}`}
                variant="outline"
                size="sm"
                icon={<ListChecks size={16} strokeWidth={2} />}
                disabled={v.movimientosPagables.length === 0}
                onClick={seleccionarPagables}
              />
              <Button
                title="Pagar lote"
                size="sm"
                icon={<Send size={16} strokeWidth={2} />}
                disabled={selectedIds.length === 0 || seleccionError !== undefined}
                onClick={abrirLote}
              />
            </>
          }
        />
      </Card>
    );
  }

  return (
    <>
      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title="Pendientes por vendedor"
      >
        <DataTable
          ariaLabel="Transferencias pendientes por vendedor"
          columns={VENDEDOR_COLUMNS}
          rows={vendedores.filas}
          actions={vendedorActions}
          loading={vendedores.loading}
          loadingMessage="Cargando vendedores..."
          error={vendedores.error}
          errorAction={
            <Button title="Reintentar" variant="outline" onClick={vendedores.reload} />
          }
          emptyMessage="No hay transferencias pendientes."
          onRowClick={elegirVendedor}
          getRowActionLabel={(row) =>
            `Ver movimientos de ${nombreVendedor(row.usuario)}`
          }
          pagination
          serverPagination={{
            page: vendedores.page,
            rowsPerPage: vendedores.limit,
            total: vendedores.data?.meta.total ?? 0,
            onPageChange: vendedores.setPage,
            onRowsPerPageChange: vendedores.setLimit,
          }}
        />
        {renderVendedorActivo()}
      </Card>

      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title="Historial de transferencias"
      >
        {historial.vendedor && (
          <InlineAlert
            variant="info"
            size="small"
            actions={
              <Button
                title="Quitar filtro"
                variant="ghost"
                size="sm"
                icon={<X size={16} strokeWidth={2} />}
                onClick={() => historial.setVendedor(null)}
              />
            }
          >
            {`Mostrando solo transferencias a ${nombreVendedor(historial.vendedor)} (${historial.vendedor.email}).`}
          </InlineAlert>
        )}
        <FilterPanel
          layout="bar"
          fields={historialFilterFields}
          labels={{ heading: "Filtros del historial de transferencias" }}
          onReset={limpiarFiltrosHistorial}
        />
        <DataTable
          ariaLabel="Historial de transferencias"
          columns={HISTORIAL_COLUMNS}
          rows={historial.data?.data ?? []}
          actions={historialActions}
          loading={historial.loading}
          loadingMessage="Cargando historial..."
          error={historial.error}
          errorAction={
            <Button title="Reintentar" variant="outline" onClick={historial.reload} />
          }
          emptyMessage="No hay transferencias que coincidan con los filtros."
          onRowClick={(row) => navigate(compraDetallePath(row.compraId))}
          getRowActionLabel={(row) =>
            `Ver la compra ${shortId(row.compraId)} de esta transferencia`
          }
          pagination
          serverPagination={{
            page: historial.page,
            rowsPerPage: historial.limit,
            total: historial.data?.meta.total ?? 0,
            onPageChange: historial.setPage,
            onRowsPerPageChange: historial.setLimit,
          }}
        />
      </Card>

      <ConfirmDialog
        open={lote.abierto}
        title="Registrar transferencia por lote"
        message="Confirmá que ya hiciste UNA transferencia al vendedor por el total y cargá su referencia. Todos los movimientos quedarán pagados con esa referencia."
        details={
          lote.vendedor
            ? [
                { label: "Vendedor", value: lote.vendedor.usuario.email },
                {
                  label: "Cuenta destino",
                  value: lote.vendedor.usuario.cuentaMercadopago ?? "—",
                },
                { label: "Cantidad", value: `${lote.cantidad} movimientos` },
                { label: "Total", value: formatCentavos(lote.totalCentavos) },
              ]
            : undefined
        }
        confirmLabel="Registrar lote"
        cancelLabel="Volver"
        variant="info"
        loading={lote.loading}
        confirmDisabled={lote.invalido}
        contentLayout="stack"
        onConfirm={lote.enviar}
        onCancel={lote.cerrar}
      >
        {lote.seleccionError && (
          <InlineAlert variant="danger" size="small">
            {lote.seleccionError}
          </InlineAlert>
        )}
        <FormField
          label="Referencia de la transferencia"
          name="lote-referencia"
          type="text"
          value={lote.referencia}
          onChange={lote.handleReferenciaChange}
          placeholder="Ej: ID de operación"
          maxLength={lote.maxLength}
          error={lote.referenciaError}
          required
          fullWidth
          autoComplete="off"
        />
      </ConfirmDialog>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

export default AdminTransferenciasPage;
