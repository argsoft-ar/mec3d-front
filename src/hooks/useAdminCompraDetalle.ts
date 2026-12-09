import { useCallback } from "react";
import { adminService } from "../services/admin.service";
import { useAdminResource } from "./useAdminResource";
import type { CompraAdminDetalle } from "../interfaces";

const DETALLE_ERROR = "No se pudo cargar la compra";

/** Detalle de GET /admin/compras/:id (pagos, ledger y órdenes). */
export function useAdminCompraDetalle(compraId: string) {
  const fetcher = useCallback(
    (): Promise<CompraAdminDetalle> =>
      adminService.obtenerCompra(compraId).then((res) => res.data),
    [compraId],
  );
  return useAdminResource(fetcher, `compra:${compraId}`, DETALLE_ERROR);
}
