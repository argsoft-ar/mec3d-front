import type {
  EstadoCompra,
  EstadoMovimiento,
  EstadoPago,
  TipoCompra,
  TipoMovimiento,
} from "./pago.interface";
import type {
  DisputaItem,
  EstadoOrdenFabricacion,
  ResolucionDisputa,
} from "./orden-fabricacion.interface";

/** Fila de la tabla de disputas: DataTable exige un `id` por fila. */
export interface DisputaFila extends DisputaItem {
  id: string;
}

export interface PayoutPendiente {
  id: string;
  tipo: TipoMovimiento;
  montoCentavos: number;
  compraId: string;
  ordenId: string | null;
  liberadoEn: string | null;
  liberableDesde: string | null;
  enRetencion: boolean;
  cuentaEnCooldown: boolean;
  cuentaHabilitadaDesde: string | null;
  /** Fuera de retención, sin cooldown de cuenta y con cuenta configurada. */
  pagable: boolean;
  usuario: {
    id: string;
    email: string;
    cuentaMercadopago: string | null;
  };
}

export interface ResumenReintentoReembolsos {
  intentados: number;
  reembolsados: number;
  pendientes: number;
  conPayoutsPagados: number;
}

export interface ResolverDisputaPayload {
  resolucion: ResolucionDisputa;
  nota: string;
}

export interface AdminListParams {
  page?: number;
  limit?: number;
}

/* ───────────────────────── Tipos compartidos del panel ───────────────────────── */

export interface UsuarioRef {
  id: string;
  email: string;
}

export interface UsuarioRefConUsername extends UsuarioRef {
  username: string | null;
}

export type MotivoNoPagable =
  | "en_retencion"
  | "cuenta_no_configurada"
  | "cuenta_en_cooldown";

/** Resolución de una revisión admin; null mientras está pendiente. */
export interface ResolucionRevision {
  admin: UsuarioRef;
  resueltaEn: string;
  nota: string;
}

/** Máximo de la nota al resolver una revisión (igual que el backend). */
export const MAX_NOTA_REVISION = 1000;
/** Máximo de movimientos por lote de payouts (una transferencia). */
export const MAX_MOVIMIENTOS_LOTE = 100;
/** Máximo de la referencia de una transferencia. */
export const MAX_REFERENCIA_PAYOUT = 255;
/** Largo máximo del texto de búsqueda de compras. */
export const MAX_BUSQUEDA_ADMIN = 100;

/** Fecha de calendario `YYYY-MM-DD` (valor de un input type="date"). */
export type FechaISODia = string;

/** Filtro por rango de fechas (inclusivo) de los listados admin. */
export interface RangoFechasFiltro {
  desde?: FechaISODia;
  hasta?: FechaISODia;
}

/* ───────────────────────── Resumen ───────────────────────── */

export interface ResumenAdmin {
  totalCobradoCentavos: number;
  pagosAprobados: number;
  comisionesPlataformaCentavos: number;
  retenidoCentavos: number;
  pendientePayoutCentavos: number;
  pendientePayoutPagableCentavos: number;
  pagadoCentavos: number;
  disputasAbiertas: number;
  reembolsosPendientes: number;
  pagosEnRevision: number;
  ordenesEnRevision: number;
  generadoEn: string;
}

/* ───────────────────────── Compras ───────────────────────── */

export interface CompraAdminFiltros extends RangoFechasFiltro {
  estado?: EstadoCompra;
  tipo?: TipoCompra;
  q?: string;
}

export interface CompraAdmin {
  id: string;
  fecha: string | null;
  tipo: TipoCompra;
  estado: EstadoCompra;
  /** null en fabricación hasta cerrar trato. */
  montoCentavos: number | null;
  moneda: string;
  comprador: UsuarioRef;
  disenador: UsuarioRefConUsername;
  diseno: { id: string; titulo: string };
  ultimoPago: { id: string; estado: EstadoPago } | null;
  ordenActiva: {
    id: string;
    estado: EstadoOrdenFabricacion;
    fabricante: UsuarioRef;
  } | null;
}

export interface RevisionPagoEstado {
  enRevision: boolean;
  motivo: string | null;
  payoutsPagadosAlReembolsar: number;
  resolucion: ResolucionRevision | null;
}

export interface PagoAdmin {
  id: string;
  ordenId: string | null;
  mpPaymentId: string | null;
  mpPreferenceId: string | null;
  estado: EstadoPago;
  montoCentavos: number;
  moneda: string;
  mpStatus: string | null;
  mpStatusDetail: string | null;
  reembolsoPendiente: boolean;
  motivoReembolso: string | null;
  mpRefundId: string | null;
  aprobadoEn: string | null;
  reembolsadoEn: string | null;
  revision: RevisionPagoEstado;
  creadoEn: string;
  actualizadoEn: string;
}

export interface MovimientoAdmin {
  id: string;
  pagoId: string;
  ordenId: string | null;
  tipo: TipoMovimiento;
  estado: EstadoMovimiento;
  montoCentavos: number;
  /** null = plataforma (retención, comisión). */
  usuario: UsuarioRef | null;
  payoutReferencia: string | null;
  payoutDestino: string | null;
  payoutAdmin: UsuarioRef | null;
  payoutLoteId: string | null;
  creadoEn: string;
  liberadoEn: string | null;
  liberableDesde: string | null;
  pagadoEn: string | null;
}

export interface DisputaOrdenAdmin {
  motivo: string;
  abiertaPor: UsuarioRef | null;
  abiertaEn: string | null;
  resolucion: ResolucionDisputa | null;
  resueltaPor: UsuarioRef | null;
  resueltaEn: string | null;
  nota: string | null;
}

export interface RevisionOrdenEstado {
  enRevision: boolean;
  motivo: string | null;
  desde: string | null;
  resolucion: ResolucionRevision | null;
}

export interface OrdenAdmin {
  id: string;
  estado: EstadoOrdenFabricacion;
  fabricante: UsuarioRef;
  /** En PESOS (no centavos). */
  precioAcordado: number | null;
  creadoEn: string;
  cerradoEn: string | null;
  confirmadaEn: string | null;
  entregadoEn: string | null;
  disputa: DisputaOrdenAdmin | null;
  revision: RevisionOrdenEstado;
}

export interface CompraAdminDetalle extends CompraAdmin {
  material: string | null;
  pagadaEn: string | null;
  canceladaEn: string | null;
  entregaConfirmada: boolean;
  entregadoEn: string | null;
  fondosLiberados: boolean;
  fondosLiberadosEn: string | null;
  pagos: PagoAdmin[];
  movimientos: MovimientoAdmin[];
  ordenes: OrdenAdmin[];
}

/* ───────────────────────── Transferencias (payouts) ───────────────────────── */

export interface MovimientoPendienteVendedor {
  id: string;
  tipo: TipoMovimiento;
  montoCentavos: number;
  compraId: string;
  ordenId: string | null;
  liberadoEn: string | null;
  liberableDesde: string | null;
  pagable: boolean;
  /** [] si es pagable. */
  motivos: MotivoNoPagable[];
}

export interface PayoutsPorVendedor {
  usuario: UsuarioRefConUsername & { cuentaMercadopago: string | null };
  cuentaEnCooldown: boolean;
  cuentaHabilitadaDesde: string | null;
  cantidad: number;
  totalCentavos: number;
  pagableCentavos: number;
  movimientosPagables: string[];
  movimientosNoPagables: {
    id: string;
    montoCentavos: number;
    motivos: MotivoNoPagable[];
  }[];
  movimientos: MovimientoPendienteVendedor[];
}

/** Fila de la tabla de vendedores: DataTable exige un `id` por fila. */
export interface PayoutsPorVendedorFila extends PayoutsPorVendedor {
  id: string;
}

export interface PagarLotePayload {
  movimientoIds: string[];
  referencia: string;
}

export interface PayoutLote {
  id: string;
  referencia: string;
  destino: string;
  montoTotalCentavos: number;
  cantidad: number;
  creadoEn: string;
  usuario: UsuarioRefConUsername;
  admin: UsuarioRef;
  movimientos: {
    id: string;
    tipo: TipoMovimiento;
    estado: "pagado";
    montoCentavos: number;
    compraId: string;
    ordenId: string | null;
    pagadoEn: string;
  }[];
}

export interface PagarLoteResponse {
  message: string;
  /** false en 201 (lote nuevo), true en 200 (ya registrado). */
  idempotente: boolean;
  data: PayoutLote;
}

export interface PayoutHistorialFiltros extends RangoFechasFiltro {
  usuarioId?: string;
  referencia?: string;
}

export interface PayoutHistorial {
  id: string;
  tipo: TipoMovimiento;
  montoCentavos: number;
  compraId: string;
  ordenId: string | null;
  pagadoEn: string;
  referencia: string;
  destino: string;
  /** null si se pagó individualmente. */
  loteId: string | null;
  vendedor: UsuarioRefConUsername;
  /** null solo en payouts anteriores a la auditoría. */
  admin: UsuarioRef | null;
}

/* ───────────────────────── Revisiones ───────────────────────── */

export type RevisionEstadoFiltro = "pendientes" | "resueltas";

export interface RevisionPago {
  id: string;
  compraId: string;
  ordenId: string | null;
  estado: EstadoPago;
  montoCentavos: number;
  moneda: string;
  mpStatus: string | null;
  reembolsoPendiente: boolean;
  motivo: string | null;
  payoutsPagadosAlReembolsar: number;
  creadoEn: string;
  actualizadoEn: string;
  compra: {
    id: string;
    estado: EstadoCompra;
    tipo: TipoCompra;
    montoCentavos: number | null;
  };
  comprador: UsuarioRef;
  disenador: UsuarioRef;
  resolucion: ResolucionRevision | null;
}

export interface RevisionOrden {
  id: string;
  compraId: string;
  estado: EstadoOrdenFabricacion;
  /** En PESOS. */
  precioAcordado: number | null;
  motivo: string | null;
  revisionDesde: string | null;
  confirmadaEn: string | null;
  compra: { id: string; estado: EstadoCompra; montoCentavos: number | null };
  comprador: UsuarioRef;
  fabricante: UsuarioRef;
  resolucion: ResolucionRevision | null;
}

export type TipoRevision = "pago" | "orden";

export interface ResolverRevisionResponse<T> {
  message: string;
  data: T;
  /** true si ya estaba resuelta con la misma nota. */
  idempotente: boolean;
}

/* ───────────────────────── Administradores ───────────────────────── */

export interface Administrador {
  id: string;
  email: string;
  username: string | null;
  creadoEn: string;
  /** null para el admin bootstrap. */
  creadoPor: UsuarioRef | null;
}

export interface CrearAdministradorPayload {
  email: string;
  password: string;
  username?: string;
}

export interface RevocarAdministradorResponse {
  message: string;
  data: { id: string; email: string; rolPrincipal: "comprador" };
}

/** Códigos de error (`code`) estables del backend admin. */
export type AdminErrorCode =
  | "REFERENCIA_EN_USO"
  | "VENDEDORES_DISTINTOS"
  | "PAYOUT_YA_PAGADO"
  | "NO_PENDIENTE"
  | "EN_RETENCION"
  | "CUENTA_NO_CONFIGURADA"
  | "CUENTA_EN_COOLDOWN"
  | "NO_EN_REVISION"
  | "REVISION_YA_RESUELTA"
  | "AUTO_REVOCACION"
  | "NO_ES_ADMIN"
  | "ULTIMO_ADMIN";

/** Contexto que el layout del panel comparte con las subsecciones (vía <Outlet context>). */
export interface AdminShellContext {
  resumen: ResumenAdmin | null;
  resumenLoading: boolean;
  resumenError: string | null;
  recargarResumen: () => void;
}