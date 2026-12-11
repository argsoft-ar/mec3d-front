import { useCallback, useState } from "react";
import { adminService } from "../services/admin.service";
import { useAdminPaginated } from "./useAdminPaginated";
import type {
  AdminListParams,
  PaginatedResponse,
  RevisionEstadoFiltro,
  RevisionOrden,
  RevisionPago,
} from "../interfaces";

export function esRevisionEstado(value: string): value is RevisionEstadoFiltro {
  return value === "pendientes" || value === "resueltas";
}

function useRevisiones<T>(
  listar: (
    params: AdminListParams,
    estado: RevisionEstadoFiltro,
  ) => Promise<PaginatedResponse<T>>,
  nombre: string,
  fallbackError: string,
) {
  const [estado, setEstado] = useState<RevisionEstadoFiltro>("pendientes");

  const fetcher = useCallback(
    (params: AdminListParams) => listar(params, estado),
    [listar, estado],
  );
  const lista = useAdminPaginated(
    fetcher,
    `revisiones:${nombre}:${estado}`,
    fallbackError,
  );

  const changeEstado = useCallback(
    (value: string) =>
      setEstado(esRevisionEstado(value) ? value : "pendientes"),
    [],
  );

  return { ...lista, estado, setEstado: changeEstado };
}

/** GET /admin/revisiones/pagos (pendientes/resueltas). */
export function useRevisionesPagos() {
  return useRevisiones<RevisionPago>(
    adminService.listarRevisionesPagos,
    "pagos",
    "No se pudieron cargar los pagos en revisión",
  );
}

/** GET /admin/revisiones/ordenes (pendientes/resueltas). */
export function useRevisionesOrdenes() {
  return useRevisiones<RevisionOrden>(
    adminService.listarRevisionesOrdenes,
    "ordenes",
    "No se pudieron cargar las órdenes en revisión",
  );
}
