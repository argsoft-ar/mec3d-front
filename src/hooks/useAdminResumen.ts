import { useCallback } from "react";
import { adminService } from "../services/admin.service";
import { useAdminResource } from "./useAdminResource";
import type { ResumenAdmin } from "../interfaces";

const RESUMEN_ERROR = "No se pudo cargar el resumen";

/** KPIs de GET /admin/resumen. `refreshKey` vuelve a pedirlos (p. ej. al cambiar de sección). */
export function useAdminResumen(refreshKey = "") {
  const fetcher = useCallback(
    (): Promise<ResumenAdmin> =>
      adminService.obtenerResumen().then((res) => res.data),
    [],
  );
  return useAdminResource(fetcher, "resumen", RESUMEN_ERROR, refreshKey);
}
