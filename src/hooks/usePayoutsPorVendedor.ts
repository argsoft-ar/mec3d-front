import { useCallback, useMemo } from "react";
import { adminService } from "../services/admin.service";
import { useAdminPaginated } from "./useAdminPaginated";
import type { AdminListParams, PayoutsPorVendedorFila } from "../interfaces";

const POR_VENDEDOR_ERROR = "No se pudieron cargar las transferencias pendientes";

/** GET /admin/payouts/pendientes/por-vendedor (paginado por vendedor). */
export function usePayoutsPorVendedor() {
  const fetcher = useCallback(
    (params: AdminListParams) => adminService.listarPayoutsPorVendedor(params),
    [],
  );
  const lista = useAdminPaginated(fetcher, "payouts:por-vendedor", POR_VENDEDOR_ERROR);

  // DataTable exige `id`: el vendedor identifica la fila.
  const filas = useMemo<PayoutsPorVendedorFila[]>(
    () => (lista.data?.data ?? []).map((v) => ({ ...v, id: v.usuario.id })),
    [lista.data],
  );

  return { ...lista, filas };
}
