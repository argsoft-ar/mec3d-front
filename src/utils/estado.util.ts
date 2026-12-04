import type {
  AdminErrorCode,
  EstadoCompra,
  EstadoMovimiento,
  EstadoOrdenFabricacion,
  EstadoPago,
  MotivoNoPagable,
  ResolucionDisputa,
  ResultadoReembolso,
  TipoCompra,
  TipoMovimiento,
} from "../interfaces";
import type { TagVariant } from "../types";

export interface EstadoVisual {
  label: string;
  variant: TagVariant;
}

const ESTADO_COMPRA: Record<EstadoCompra, EstadoVisual> = {
  pendiente_pago: { label: "Pago pendiente", variant: "warning" },
  pagada: { label: "Pagada", variant: "success" },
  completada: { label: "Completada", variant: "success" },
  reembolsada: { label: "Reembolsada", variant: "info" },
  cancelada: { label: "Cancelada", variant: "danger" },
};

const ESTADO_PAGO: Record<EstadoPago, EstadoVisual> = {
  pendiente: { label: "Pendiente", variant: "warning" },
  aprobado: { label: "Aprobado", variant: "success" },
  rechazado: { label: "Rechazado", variant: "danger" },
  reembolsado: { label: "Reembolsado", variant: "info" },
};

const ESTADO_ORDEN: Record<EstadoOrdenFabricacion, EstadoVisual> = {
  solicitado: { label: "Solicitado", variant: "info" },
  en_negociacion: { label: "En negociación", variant: "warning" },
  trato_cerrado: { label: "Trato cerrado", variant: "success" },
  confirmada: { label: "Entrega confirmada por el comprador", variant: "info" },
  en_disputa: { label: "En disputa", variant: "danger" },
  rechazado: { label: "Rechazado", variant: "danger" },
  cancelado: { label: "Cancelado", variant: "danger" },
  completado: { label: "Completado", variant: "success" },
};

export const AVISO_EN_DISPUTA =
  "Un administrador revisará el caso. Los fondos quedan congelados hasta que se resuelva.";

const ESTADO_MOVIMIENTO: Record<EstadoMovimiento, EstadoVisual> = {
  retenido: { label: "Retenido", variant: "warning" },
  liberado: { label: "Liberado", variant: "info" },
  pendiente_payout: { label: "Pendiente de cobro", variant: "info" },
  pagado: { label: "Pagado", variant: "success" },
  reembolsado: { label: "Reembolsado", variant: "neutral" },
};

const TIPO_MOVIMIENTO: Record<TipoMovimiento, string> = {
  retencion: "Retención",
  comision_plataforma: "Comisión de plataforma",
  regalia_disenador: "Regalía de diseñador",
  pago_fabricante: "Pago de fabricación",
  pago_disenador: "Pago de diseño",
  reembolso: "Reembolso",
};

export const estadoCompraVisual = (estado: EstadoCompra): EstadoVisual =>
  ESTADO_COMPRA[estado];

export const estadoPagoVisual = (estado: EstadoPago): EstadoVisual =>
  ESTADO_PAGO[estado];

export const estadoMovimientoVisual = (
  estado: EstadoMovimiento,
): EstadoVisual => ESTADO_MOVIMIENTO[estado];

export const tipoMovimientoLabel = (tipo: TipoMovimiento): string =>
  TIPO_MOVIMIENTO[tipo];

export const estadoOrdenVisual = (
  estado: EstadoOrdenFabricacion,
): EstadoVisual => ESTADO_ORDEN[estado];

const RESOLUCION_DISPUTA: Record<ResolucionDisputa, string> = {
  liberar_fabricante: "Liberar fondos al fabricante",
  reembolsar_comprador: "Reembolsar al comprador",
};

export const resolucionDisputaLabel = (resolucion: ResolucionDisputa): string =>
  RESOLUCION_DISPUTA[resolucion];

const TIPO_COMPRA: Record<TipoCompra, string> = {
  descarga: "Descarga",
  fabricacion: "Fabricación",
};

export const tipoCompraLabel = (tipo: TipoCompra): string => TIPO_COMPRA[tipo];

/** Opciones de filtro (select) a partir de un mapa valor → label. */
function toOptions<K extends string>(
  labels: Record<K, string>,
): { value: K; label: string }[] {
  return (Object.keys(labels) as K[]).map((value) => ({
    value,
    label: labels[value],
  }));
}

export const TIPO_COMPRA_OPTIONS = toOptions(TIPO_COMPRA);

export const ESTADO_COMPRA_OPTIONS = toOptions(
  Object.fromEntries(
    Object.entries(ESTADO_COMPRA).map(([k, v]) => [k, v.label]),
  ) as Record<EstadoCompra, string>,
);

export function esEstadoCompra(value: string): value is EstadoCompra {
  return Object.hasOwn(ESTADO_COMPRA, value);
}

export function esTipoCompra(value: string): value is TipoCompra {
  return Object.hasOwn(TIPO_COMPRA, value);
}

const MOTIVO_NO_PAGABLE: Record<MotivoNoPagable, string> = {
  en_retencion: "En retención",
  cuenta_no_configurada: "Sin cuenta configurada",
  cuenta_en_cooldown: "Cuenta en cooldown",
};

export const motivoNoPagableLabel = (motivo: MotivoNoPagable): string =>
  MOTIVO_NO_PAGABLE[motivo];

const MOTIVO_REVISION: Readonly<Record<string, string>> = {
  refund_parcial_en_mp: "Reembolso parcial en Mercado Pago",
  payouts_pagados_al_reembolsar: "Reembolso con payouts ya transferidos",
  entrega_vencida: "Entrega vencida",
};

/** Motivo de revisión (texto libre del backend): label conocido o el código tal cual. */
export function motivoRevisionLabel(motivo: string | null | undefined): string {
  if (!motivo) return "—";
  return Object.hasOwn(MOTIVO_REVISION, motivo)
    ? MOTIVO_REVISION[motivo]
    : motivo;
}

/** Mensajes claros para los `code` de error de los endpoints /admin. */
const ADMIN_ERROR_MESSAGE: Record<AdminErrorCode, string> = {
  REFERENCIA_EN_USO:
    "Esa referencia ya se usó para otra transferencia. Cada transferencia necesita una referencia única.",
  VENDEDORES_DISTINTOS:
    "Los movimientos son de más de un vendedor. Un lote solo puede cubrir a un vendedor.",
  PAYOUT_YA_PAGADO:
    "Alguno de los movimientos ya fue pagado con otra referencia. Se actualizó la lista.",
  NO_PENDIENTE:
    "Alguno de los movimientos ya no está pendiente de pago. Se actualizó la lista.",
  EN_RETENCION:
    "Alguno de los movimientos sigue en período de retención. Se actualizó la lista.",
  CUENTA_NO_CONFIGURADA:
    "El vendedor no tiene una cuenta de Mercado Pago configurada.",
  CUENTA_EN_COOLDOWN:
    "El vendedor cambió su cuenta hace menos de 24 h. Esperá a que se habilite para pagarle.",
  NO_EN_REVISION: "Ya no está marcado para revisión. Se actualizó la lista.",
  REVISION_YA_RESUELTA:
    "Otro administrador ya resolvió esta revisión con otra nota. Se actualizó la lista.",
  AUTO_REVOCACION: "No podés revocar tu propio rol de administrador.",
  NO_ES_ADMIN: "Ese usuario ya no es administrador. Se actualizó la lista.",
  ULTIMO_ADMIN:
    "No se puede revocar: la plataforma quedaría sin administradores.",
};

export function mensajeErrorAdmin(
  code: string | null | undefined,
): string | undefined {
  return code && Object.hasOwn(ADMIN_ERROR_MESSAGE, code)
    ? ADMIN_ERROR_MESSAGE[code as AdminErrorCode]
    : undefined;
}

/** El comprador solo puede disputar con el trato cerrado o la entrega declarada y el pago acreditado. */
export function puedeDisputarOrden(
  estadoOrden: EstadoOrdenFabricacion | null | undefined,
  estadoCompra: EstadoCompra | null | undefined,
): boolean {
  return (
    (estadoOrden === "trato_cerrado" || estadoOrden === "confirmada") &&
    compraPagada(estadoCompra)
  );
}

/** La descarga del archivo solo se habilita con el pago acreditado. */
export function compraPagada(estado: EstadoCompra | null | undefined): boolean {
  return estado === "pagada" || estado === "completada";
}

/** Compra terminada sin entrega (reembolsada/cancelada): no admite acciones, solo ocultarla. */
export function compraFinalizada(
  estado: EstadoCompra | null | undefined,
): boolean {
  return estado === "reembolsada" || estado === "cancelada";
}

const ESTADOS_CHAT_CERRABLE: ReadonlySet<EstadoOrdenFabricacion> = new Set([
  "solicitado",
  "en_negociacion",
  "completado",
  "cancelado",
  "rechazado",
]);

/** No se puede cerrar el chat con el trato cerrado, la entrega pendiente o la orden en disputa. */
export function puedeCerrarChat(
  estadoOrden: EstadoOrdenFabricacion | null | undefined,
): boolean {
  return estadoOrden != null && ESTADOS_CHAT_CERRABLE.has(estadoOrden);
}

/** Con la solicitud abierta, cerrar el chat la cancela (comprador) o la rechaza (fabricante). */
export function solicitudAbierta(
  estadoOrden: EstadoOrdenFabricacion | null | undefined,
): boolean {
  return estadoOrden === "solicitado" || estadoOrden === "en_negociacion";
}

/** true si la fecha de liberación todavía no llegó (el payout sigue en retención). */
export function enRetencionHasta(
  liberableDesde: string | null | undefined,
): boolean {
  if (!liberableDesde) return false;
  const time = new Date(liberableDesde).getTime();
  return !Number.isNaN(time) && time > Date.now();
}

export function mensajeReembolso(reembolso: ResultadoReembolso): {
  message: string;
  type: "success" | "info" | "warning";
} {
  switch (reembolso) {
    case "reembolsado":
      return {
        message: "Orden cancelada. El pago fue reembolsado.",
        type: "success",
      };
    case "pendiente":
      return {
        message:
          "Orden cancelada. El reembolso quedó pendiente y se procesará a la brevedad.",
        type: "warning",
      };
    case "no_aplica":
      return {
        message: "Orden cancelada. No había un pago que reembolsar.",
        type: "info",
      };
  }
}
