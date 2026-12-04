import { useCallback, useState } from "react";
import { adminService } from "../services/admin.service";
import { HttpError, getErrorToast } from "../services/http.client";
import { registrarSiAdminDenegado } from "../utils/admin-access.util";
import { mensajeErrorAdmin } from "../utils/estado.util";
import type { Administrador } from "../interfaces";
import type { AddToast } from "../types";

/** POST /admin/administradores/:id/revocar (pasa el rol a comprador). */
export function useRevocarAdministrador(addToast: AddToast, onDone: () => void) {
  const [admin, setAdmin] = useState<Administrador | null>(null);
  const [loading, setLoading] = useState(false);

  const abrir = useCallback((item: Administrador) => setAdmin(item), []);
  const cerrar = useCallback(() => setAdmin(null), []);

  const enviar = useCallback(async () => {
    if (!admin) return;
    setLoading(true);
    try {
      await adminService.revocarAdministrador(admin.id);
      addToast("Rol de administrador revocado", "success");
      setAdmin(null);
      onDone();
    } catch (error) {
      // AUTO_REVOCACION es un 403 de negocio: no marca el acceso como denegado.
      registrarSiAdminDenegado(error);
      const fallback = getErrorToast(error, "No se pudo revocar el rol");
      const code = error instanceof HttpError ? error.code : null;
      addToast(mensajeErrorAdmin(code) ?? fallback.message, fallback.type, 6000);
      setAdmin(null);
      // 404/409 (NO_ES_ADMIN, ULTIMO_ADMIN): se refresca la lista.
      if (
        error instanceof HttpError &&
        (error.status === 404 || error.status === 409)
      ) {
        onDone();
      }
    } finally {
      setLoading(false);
    }
  }, [admin, addToast, onDone]);

  return { admin, abierto: admin !== null, loading, abrir, cerrar, enviar };
}
