import { cacheGet, cacheSet } from "../services/cache";
import { HttpError } from "../services/http.client";
import { getCurrentUserRole } from "../services/session";

const ADMIN_DENIED_KEY = "admin:denied";
const ADMIN_DENIED_TTL = 60 * 60 * 1000;

/** El rol viaja en `auth_user.rolPrincipal`; un 403 del backend manda sobre ese dato local. */
export function puedeVerAdmin(): boolean {
  return (
    getCurrentUserRole() === "admin" &&
    cacheGet<boolean>(ADMIN_DENIED_KEY) !== true
  );
}

/** Se invoca ante un 403 de /admin/*: oculta el link y bloquea la ruta hasta cerrar sesión. */
export function marcarAdminDenegado(): void {
  cacheSet(ADMIN_DENIED_KEY, true, ADMIN_DENIED_TTL);
}

/**
 * 403 que significa "ya no sos admin" (rol revocado o nunca lo fue). AUTO_REVOCACION es un
 * 403 de negocio (intentar revocarse a sí mismo): el usuario sigue siendo admin.
 */
export function esAccesoAdminDenegado(error: unknown): boolean {
  return (
    error instanceof HttpError &&
    error.status === 403 &&
    error.code !== "AUTO_REVOCACION"
  );
}

/** Marca el acceso como denegado si el error es un 403 de rol. Devuelve true si lo marcó. */
export function registrarSiAdminDenegado(error: unknown): boolean {
  if (!esAccesoAdminDenegado(error)) return false;
  marcarAdminDenegado();
  return true;
}
