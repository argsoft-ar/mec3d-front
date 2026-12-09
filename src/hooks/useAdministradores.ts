import { useCallback } from "react";
import { adminService } from "../services/admin.service";
import { useAdminResource } from "./useAdminResource";
import type { Administrador } from "../interfaces";

const ADMINS_ERROR = "No se pudieron cargar los administradores";

/** GET /admin/administradores (lista corta, sin paginar). */
export function useAdministradores() {
  const fetcher = useCallback(
    (): Promise<Administrador[]> =>
      adminService.listarAdministradores().then((res) => res.data),
    [],
  );
  return useAdminResource(fetcher, "administradores", ADMINS_ERROR);
}
