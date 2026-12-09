import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import Card from "../../components/Card/Card";
import StatGroup from "../../components/StatGroup/StatGroup";
import SpecGrid from "../../components/SpecGrid/SpecGrid";
import DataTable from "../../components/DataTable/DataTable";
import type { ColumnDef } from "../../components/DataTable/DataTable.types";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Button from "../../components/Button/Button";
import PageLoader from "../../components/PageLoader/PageLoader";
import MaterialTag from "../../components/MaterialTag/MaterialTag";
import MaterialTagList from "../../components/MaterialTag/MaterialTagList";
import type { MaterialTagListItem } from "../../components/MaterialTag/MaterialTagList.types";
import type { StatItem } from "../../components/StatGroup/StatGroup.types";
import type { SpecGridItem } from "../../components/SpecGrid/SpecGrid.types";
import { useAdminCompraDetalle } from "../../hooks/useAdminCompraDetalle";
import {
  estadoCompraVisual,
  estadoMovimientoVisual,
  estadoOrdenVisual,
  estadoPagoVisual,
  motivoRevisionLabel,
  resolucionDisputaLabel,
  tipoCompraLabel,
  tipoMovimientoLabel,
} from "../../utils/estado.util";
import {
  formatBoolean,
  formatCentavos,
  formatDateTime,
  formatPesos,
  shortId,
} from "../../utils/format.util";
import type {
  CompraAdminDetalle,
  MovimientoAdmin,
  OrdenAdmin,
  PagoAdmin,
  ResolucionRevision,
} from "../../interfaces";
import { ADMIN_PATHS } from "./admin-secciones";

function idCell(value: unknown) {
  return shortId(typeof value === "string" ? value : null);
}

function idTitle(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function fechaCell(value: unknown) {
  return formatDateTime(typeof value === "string" ? value : null);
}

function resolucionRevisionTexto(r: ResolucionRevision): string {
  return `Revisado por ${r.admin.email} el ${formatDateTime(r.resueltaEn)}: ${r.nota}`;
}

function renderEstadoPago(row: PagoAdmin) {
  const estado = estadoPagoVisual(row.estado);
  const items: MaterialTagListItem[] = [
    { label: estado.label, variant: estado.variant },
  ];
  if (row.reembolsoPendiente) {
    items.push({
      label: "Reembolso pendiente",
      variant: "warning",
      title: row.motivoReembolso ?? undefined,
    });
  }
  if (row.revision.enRevision) {
    items.push({
      label: "En revisión",
      variant: "danger",
      title: motivoRevisionLabel(row.revision.motivo),
    });
  } else if (row.revision.resolucion) {
    items.push({
      label: "Revisado",
      variant: "success",
      title: resolucionRevisionTexto(row.revision.resolucion),
    });
  }
  return (
    <MaterialTagList
      items={items}
      size="sm"
      direction="column"
      ariaLabel="Estado del pago"
    />
  );
}

const PAGO_COLUMNS: ColumnDef<PagoAdmin>[] = [
  { key: "id", header: "Pago", width: 100, renderCell: idCell, cellTitle: idTitle },
  { key: "creadoEn", header: "Creado", width: 140, renderCell: fechaCell },
  {
    key: "montoCentavos",
    header: "Monto",
    align: "right",
    renderCell: (value) => formatCentavos(Number(value)),
  },
  {
    key: "estado",
    header: "Estado",
    width: 200,
    renderCell: (_value, row) => renderEstadoPago(row),
  },
  {
    key: "mpPaymentId",
    header: "Pago MP",
    truncateLines: 1,
    renderCell: (value) => (typeof value === "string" ? value : "—"),
    cellTitle: (_value, row) =>
      [row.mpStatus, row.mpStatusDetail].filter(Boolean).join(" · ") ||
      undefined,
  },
  { key: "aprobadoEn", header: "Aprobado", width: 140, renderCell: fechaCell },
  {
    key: "reembolsadoEn",
    header: "Reembolsado",
    width: 140,
    renderCell: fechaCell,
  },
  {
    key: "revision",
    header: "Revisión",
    width: 220,
    truncateLines: 3,
    renderCell: (_value, row) => {
      const { revision } = row;
      if (revision.resolucion) return revision.resolucion.nota;
      return revision.motivo ? motivoRevisionLabel(revision.motivo) : "—";
    },
    cellTitle: (_value, row) =>
      row.revision.resolucion
        ? resolucionRevisionTexto(row.revision.resolucion)
        : undefined,
  },
];

const MOVIMIENTO_COLUMNS: ColumnDef<MovimientoAdmin>[] = [
  { key: "creadoEn", header: "Fecha", width: 140, renderCell: fechaCell },
  {
    key: "tipo",
    header: "Tipo",
    renderCell: (_value, row) => tipoMovimientoLabel(row.tipo),
  },
  {
    key: "estado",
    header: "Estado",
    renderCell: (_value, row) => {
      const visual = estadoMovimientoVisual(row.estado);
      return <MaterialTag label={visual.label} variant={visual.variant} size="sm" />;
    },
  },
  {
    key: "montoCentavos",
    header: "Monto",
    align: "right",
    renderCell: (value) => formatCentavos(Number(value)),
  },
  {
    key: "usuario",
    header: "Beneficiario",
    truncateLines: 1,
    renderCell: (_value, row) => row.usuario?.email ?? "Plataforma",
    cellTitle: (_value, row) => row.usuario?.email,
  },
  {
    key: "liberableDesde",
    header: "Liberable desde",
    width: 140,
    renderCell: fechaCell,
  },
  {
    key: "payoutReferencia",
    header: "Referencia",
    truncateLines: 2,
    renderCell: (value) => (typeof value === "string" ? value : "—"),
    cellTitle: (_value, row) =>
      row.payoutDestino ? `Destino: ${row.payoutDestino}` : undefined,
  },
  {
    key: "payoutDestino",
    header: "Cuenta destino",
    truncateLines: 1,
    renderCell: (value) => (typeof value === "string" ? value : "—"),
  },
  {
    key: "payoutAdmin",
    header: "Registró",
    truncateLines: 1,
    renderCell: (_value, row) => row.payoutAdmin?.email ?? "—",
    cellTitle: (_value, row) => row.payoutAdmin?.email,
  },
  {
    key: "payoutLoteId",
    header: "Lote",
    width: 100,
    renderCell: (value) =>
      typeof value === "string" ? shortId(value) : "Individual",
    cellTitle: idTitle,
  },
  { key: "pagadoEn", header: "Pagado", width: 140, renderCell: fechaCell },
];

function disputaTexto(orden: OrdenAdmin): string | undefined {
  const { disputa } = orden;
  if (!disputa) return undefined;
  const partes = [
    `Motivo: ${disputa.motivo}`,
    disputa.abiertaPor
      ? `Abierta por ${disputa.abiertaPor.email} el ${formatDateTime(disputa.abiertaEn)}`
      : undefined,
    disputa.resolucion
      ? `Resolución: ${resolucionDisputaLabel(disputa.resolucion)} (${disputa.resueltaPor?.email ?? "—"}, ${formatDateTime(disputa.resueltaEn)})`
      : "Sin resolver",
    disputa.nota ? `Nota: ${disputa.nota}` : undefined,
  ];
  return partes.filter(Boolean).join("\n");
}

function renderDisputa(orden: OrdenAdmin) {
  const { disputa } = orden;
  if (!disputa) return "—";
  const items: MaterialTagListItem[] = [
    disputa.resolucion
      ? {
          label: resolucionDisputaLabel(disputa.resolucion),
          variant: "info",
          title: disputaTexto(orden),
        }
      : { label: "Disputa abierta", variant: "danger", title: disputaTexto(orden) },
  ];
  return (
    <MaterialTagList
      items={items}
      size="sm"
      direction="column"
      ariaLabel="Disputa"
    />
  );
}

function renderRevisionOrden(orden: OrdenAdmin) {
  const { revision } = orden;
  if (revision.enRevision) {
    return (
      <MaterialTag
        label="En revisión"
        variant="danger"
        size="sm"
        title={`${motivoRevisionLabel(revision.motivo)} desde ${formatDateTime(revision.desde)}`}
      />
    );
  }
  if (revision.resolucion) {
    return (
      <MaterialTag
        label="Revisada"
        variant="success"
        size="sm"
        title={resolucionRevisionTexto(revision.resolucion)}
      />
    );
  }
  return "—";
}

const ORDEN_COLUMNS: ColumnDef<OrdenAdmin>[] = [
  { key: "id", header: "Orden", width: 100, renderCell: idCell, cellTitle: idTitle },
  {
    key: "estado",
    header: "Estado",
    renderCell: (_value, row) => {
      const visual = estadoOrdenVisual(row.estado);
      return <MaterialTag label={visual.label} variant={visual.variant} size="sm" />;
    },
  },
  {
    key: "fabricante",
    header: "Fabricante",
    truncateLines: 1,
    renderCell: (_value, row) => row.fabricante.email,
    cellTitle: (_value, row) => row.fabricante.email,
  },
  {
    key: "precioAcordado",
    header: "Precio acordado",
    align: "right",
    renderCell: (value) => formatPesos(typeof value === "number" ? value : null),
  },
  { key: "cerradoEn", header: "Trato cerrado", width: 140, renderCell: fechaCell },
  { key: "entregadoEn", header: "Entregado", width: 140, renderCell: fechaCell },
  {
    key: "disputa",
    header: "Disputa",
    width: 200,
    renderCell: (_value, row) => renderDisputa(row),
  },
  {
    key: "revision",
    header: "Revisión",
    renderCell: (_value, row) => renderRevisionOrden(row),
  },
];

function buildStats(c: CompraAdminDetalle): StatItem[] {
  const estado = estadoCompraVisual(c.estado);
  const pendientes = c.movimientos.filter((m) => m.estado === "pendiente_payout");
  const pagados = c.movimientos.filter((m) => m.estado === "pagado");
  return [
    {
      key: "monto",
      label: "Monto",
      value: typeof c.montoCentavos === "number" ? formatCentavos(c.montoCentavos) : "—",
      caption: tipoCompraLabel(c.tipo),
      badge: { label: estado.label, variant: estado.variant },
    },
    {
      key: "pagos",
      label: "Intentos de pago",
      value: String(c.pagos.length),
      caption: c.pagadaEn ? `Pagada ${formatDateTime(c.pagadaEn)}` : "Sin pago acreditado",
    },
    {
      key: "fondos",
      label: "Fondos",
      value: c.fondosLiberados ? "Liberados" : "Retenidos",
      caption: c.fondosLiberadosEn
        ? `Liberados ${formatDateTime(c.fondosLiberadosEn)}`
        : undefined,
      badge: c.fondosLiberados
        ? { label: "Liberados", variant: "success" }
        : { label: "En escrow", variant: "warning" },
    },
    {
      key: "payouts",
      label: "Payouts",
      value: `${pagados.length} pagados`,
      caption: `${pendientes.length} pendientes de transferir`,
    },
  ];
}

function buildSpecs(c: CompraAdminDetalle): SpecGridItem[] {
  return [
    { label: "ID de compra", value: c.id },
    { label: "Fecha", value: formatDateTime(c.fecha) },
    { label: "Diseño", value: c.diseno.titulo },
    { label: "Material", value: c.material ?? "" },
    { label: "Comprador", value: c.comprador.email },
    {
      label: "Diseñador",
      value: c.disenador.username
        ? `${c.disenador.email} (@${c.disenador.username})`
        : c.disenador.email,
    },
    {
      label: "Fabricante (orden activa)",
      value: c.ordenActiva?.fabricante.email ?? "",
    },
    {
      label: "Entrega confirmada",
      value: c.entregaConfirmada
        ? `${formatBoolean(true)} · ${formatDateTime(c.entregadoEn)}`
        : formatBoolean(false),
    },
    { label: "Cancelada", value: c.canceladaEn ? formatDateTime(c.canceladaEn) : "" },
    { label: "Moneda", value: c.moneda },
  ];
}

function buildCasoOrden(orden: OrdenAdmin): SpecGridItem[] {
  const { disputa, revision } = orden;
  const items: SpecGridItem[] = [];
  if (disputa) {
    items.push(
      { label: "Motivo de la disputa", value: disputa.motivo },
      {
        label: "Abierta por",
        value: disputa.abiertaPor
          ? `${disputa.abiertaPor.email} · ${formatDateTime(disputa.abiertaEn)}`
          : formatDateTime(disputa.abiertaEn),
      },
      {
        label: "Resolución",
        value: disputa.resolucion ? (
          <MaterialTag
            label={resolucionDisputaLabel(disputa.resolucion)}
            variant="info"
            size="sm"
          />
        ) : (
          <MaterialTag label="Sin resolver" variant="danger" size="sm" />
        ),
      },
      {
        label: "Resuelta por",
        value: disputa.resueltaPor
          ? `${disputa.resueltaPor.email} · ${formatDateTime(disputa.resueltaEn)}`
          : "",
      },
      { label: "Nota de la resolución", value: disputa.nota ?? "" },
    );
  }
  if (revision.enRevision || revision.resolucion) {
    items.push(
      {
        label: "Revisión",
        value: revision.enRevision ? (
          <MaterialTag label="En revisión" variant="danger" size="sm" />
        ) : (
          <MaterialTag label="Revisada" variant="success" size="sm" />
        ),
      },
      { label: "Motivo de la revisión", value: motivoRevisionLabel(revision.motivo) },
      { label: "En revisión desde", value: formatDateTime(revision.desde) },
      {
        label: "Revisada por",
        value: revision.resolucion
          ? `${revision.resolucion.admin.email} · ${formatDateTime(revision.resolucion.resueltaEn)}`
          : "",
      },
      { label: "Nota de la revisión", value: revision.resolucion?.nota ?? "" },
    );
  }
  return items;
}

function AdminCompraDetallePage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const detalle = useAdminCompraDetalle(id);
  const compra = detalle.data;

  const volver = (
    <Button
      title="Volver a compras"
      variant="outline"
      size="sm"
      icon={<ArrowLeft size={16} strokeWidth={2} />}
      onClick={() => navigate(ADMIN_PATHS.compras)}
    />
  );

  if (!compra) {
    if (detalle.notFound) {
      return (
        <InlineAlert variant="warning" title="Compra no encontrada" actions={volver}>
          La compra no existe o el enlace es incorrecto.
        </InlineAlert>
      );
    }
    if (detalle.error) {
      return (
        <InlineAlert
          variant="danger"
          actions={
            <>
              <Button title="Reintentar" variant="outline" size="sm" onClick={detalle.reload} />
              {volver}
            </>
          }
        >
          {detalle.error}
        </InlineAlert>
      );
    }
    return <PageLoader label="Cargando compra..." />;
  }

  const ordenesConCaso = compra.ordenes.filter(
    (o) =>
      o.disputa !== null || o.revision.enRevision || o.revision.resolucion !== null,
  );

  return (
    <>
      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title="Resumen de la compra"
        actions={
          <>
            <Button
              title="Actualizar"
              variant="ghost"
              size="sm"
              icon={<RefreshCw size={16} strokeWidth={2} />}
              loading={detalle.loading}
              onClick={detalle.reload}
            />
            {volver}
          </>
        }
      >
        {detalle.error && (
          <InlineAlert variant="danger" size="small">
            {detalle.error}
          </InlineAlert>
        )}
        <StatGroup items={buildStats(compra)} />
        <SpecGrid items={buildSpecs(compra)} size="large" variant="flat" />
      </Card>

      <Card as="section" variant="section" headingLevel={2} title="Pagos">
        <DataTable
          ariaLabel="Pagos de la compra"
          columns={PAGO_COLUMNS}
          rows={compra.pagos}
          emptyMessage="La compra no tiene intentos de pago."
        />
      </Card>

      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title="Movimientos del ledger y transferencias"
      >
        <DataTable
          ariaLabel="Movimientos del ledger"
          columns={MOVIMIENTO_COLUMNS}
          rows={compra.movimientos}
          emptyMessage="La compra no tiene movimientos registrados."
        />
      </Card>

      {(compra.tipo === "fabricacion" || compra.ordenes.length > 0) && (
        <Card
          as="section"
          variant="section"
          headingLevel={2}
          title="Órdenes de fabricación"
        >
          {ordenesConCaso.map((orden) => (
            <Card
              key={orden.id}
              as="article"
              variant="bordered"
              headingLevel={3}
              title={`Orden ${shortId(orden.id)}: disputa y revisión`}
              disableHover
            >
              <SpecGrid items={buildCasoOrden(orden)} size="large" variant="flat" />
            </Card>
          ))}
          <DataTable
            ariaLabel="Órdenes de fabricación"
            columns={ORDEN_COLUMNS}
            rows={compra.ordenes}
            emptyMessage="La compra no tiene órdenes de fabricación."
          />
        </Card>
      )}
    </>
  );
}

export default AdminCompraDetallePage;
