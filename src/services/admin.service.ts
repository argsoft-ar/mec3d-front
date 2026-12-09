import type {
  AdminListParams,
  Administrador,
  ApiResponse,
  CompraAdmin,
  CompraAdminDetalle,
  CompraAdminFiltros,
  CrearAdministradorPayload,
  DisputaEstadoFiltro,
  DisputaItem,
  MovimientoBilletera,
  PagarLotePayload,
  PagarLoteResponse,
  PaginatedResponse,
  PayoutHistorial,
  PayoutHistorialFiltros,
  PayoutPendiente,
  PayoutsPorVendedor,
  QueryValue,
  ResolverDisputaPayload,
  ResolverDisputaResponse,
  ResolverRevisionResponse,
  ResumenAdmin,
  ResumenReintentoReembolsos,
  RevisionEstadoFiltro,
  RevisionOrden,
  RevisionPago,
  RevocarAdministradorResponse,
} from "../interfaces";
import { request } from "./http.client";
import { apiPath } from "../utils/api-path.util";
import { buildQueryString } from "../utils/query.util";

function paginationQuery(
  { page, limit }: AdminListParams,
  extra: Record<string, string> = {},
): string {
  const query = new URLSearchParams(extra);
  if (page !== undefined) query.set("page", String(page));
  if (limit !== undefined) query.set("limit", String(limit));
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

/** Paginación + filtros opcionales: omite vacíos (buildQueryString). */
function pageQuery(
  { page, limit }: AdminListParams,
  filtros: Readonly<Record<string, QueryValue>> = {},
): string {
  return buildQueryString({ ...filtros, page, limit });
}

export const adminService = {
  listarPayoutsPendientes: (params: AdminListParams = {}) =>
    request<PaginatedResponse<PayoutPendiente>>(
      `/admin/payouts/pendientes${paginationQuery(params)}`,
    ),

  marcarPayoutPagado: (payoutId: string, referencia: string) =>
    request<ApiResponse<MovimientoBilletera>>(
      apiPath`/admin/payouts/${payoutId}/marcar-pagado`,
      { method: "POST", body: JSON.stringify({ referencia }) },
    ),

  listarDisputas: (
    params: AdminListParams = {},
    estado: DisputaEstadoFiltro = "abiertas",
  ) =>
    request<PaginatedResponse<DisputaItem>>(
      `/admin/disputas${paginationQuery(params, { estado })}`,
    ),

  resolverDisputa: (ordenId: string, payload: ResolverDisputaPayload) =>
    request<ResolverDisputaResponse>(apiPath`/admin/disputas/${ordenId}/resolver`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  reintentarReembolsosPendientes: () =>
    request<ResumenReintentoReembolsos>(
      "/admin/pagos/reembolsos-pendientes/reintentar",
      { method: "POST" },
    ),

  obtenerResumen: () =>
    request<{ data: ResumenAdmin }>("/admin/resumen"),

  listarCompras: (params: AdminListParams = {}, filtros: CompraAdminFiltros = {}) =>
    request<PaginatedResponse<CompraAdmin>>(
      `/admin/compras${pageQuery(params, { ...filtros })}`,
    ),

  obtenerCompra: (compraId: string) =>
    request<{ data: CompraAdminDetalle }>(apiPath`/admin/compras/${compraId}`),

  listarPayoutsPorVendedor: (params: AdminListParams = {}) =>
    request<PaginatedResponse<PayoutsPorVendedor>>(
      `/admin/payouts/pendientes/por-vendedor${pageQuery(params)}`,
    ),

  pagarLote: (payload: PagarLotePayload) =>
    request<PagarLoteResponse>("/admin/payouts/lote", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listarHistorialPayouts: (
    params: AdminListParams = {},
    filtros: PayoutHistorialFiltros = {},
  ) =>
    request<PaginatedResponse<PayoutHistorial>>(
      `/admin/payouts/historial${pageQuery(params, { ...filtros })}`,
    ),

  listarRevisionesPagos: (
    params: AdminListParams = {},
    estado: RevisionEstadoFiltro = "pendientes",
  ) =>
    request<PaginatedResponse<RevisionPago>>(
      `/admin/revisiones/pagos${pageQuery(params, { estado })}`,
    ),

  listarRevisionesOrdenes: (
    params: AdminListParams = {},
    estado: RevisionEstadoFiltro = "pendientes",
  ) =>
    request<PaginatedResponse<RevisionOrden>>(
      `/admin/revisiones/ordenes${pageQuery(params, { estado })}`,
    ),

  resolverRevisionPago: (pagoId: string, nota: string) =>
    request<ResolverRevisionResponse<RevisionPago>>(
      apiPath`/admin/revisiones/pagos/${pagoId}/resolver`,
      { method: "POST", body: JSON.stringify({ nota }) },
    ),

  resolverRevisionOrden: (ordenId: string, nota: string) =>
    request<ResolverRevisionResponse<RevisionOrden>>(
      apiPath`/admin/revisiones/ordenes/${ordenId}/resolver`,
      { method: "POST", body: JSON.stringify({ nota }) },
    ),

  listarAdministradores: () =>
    request<{ data: Administrador[] }>("/admin/administradores"),

  crearAdministrador: (payload: CrearAdministradorPayload) =>
    request<ApiResponse<Administrador>>("/admin/administradores", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  revocarAdministrador: (usuarioId: string) =>
    request<RevocarAdministradorResponse>(
      apiPath`/admin/administradores/${usuarioId}/revocar`,
      { method: "POST" },
    ),
};
