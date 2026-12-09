import { useCallback, useEffect, useState } from "react";
import { getErrorMessage, isNotFoundError } from "../services/http.client";
import { registrarSiAdminDenegado } from "../utils/admin-access.util";

interface ResourceResult<T> {
  key: string;
  data: T | null;
  error: string | null;
  forbidden: boolean;
  notFound: boolean;
}

/**
 * Recurso no paginado de /admin (resumen, detalle, listas cortas). `fetcher` debe ser
 * estable (useCallback) y `resourceKey` identificar qué se pide. Nada se cachea: los
 * datos de admin (emails, cuentas) solo viven en memoria del componente.
 */
export function useAdminResource<T>(
  fetcher: () => Promise<T>,
  resourceKey: string,
  fallbackError: string,
  /** Cambiarlo vuelve a pedir el recurso conservando el último dato visible. */
  refreshToken: string | number = "",
) {
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState<ResourceResult<T> | null>(null);

  const key = `${resourceKey}|${refreshToken}|${reloadToken}`;

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((data) => {
        if (!cancelled) {
          setResult({ key, data, error: null, forbidden: false, notFound: false });
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setResult({
          key,
          data: null,
          error: getErrorMessage(error, fallbackError),
          forbidden: registrarSiAdminDenegado(error),
          notFound: isNotFoundError(error),
        });
      });
    return () => {
      cancelled = true;
    };
  }, [key, fetcher, fallbackError]);

  const reload = useCallback(() => setReloadToken((t) => t + 1), []);

  const current = result?.key === key ? result : null;
  // Al recargar el mismo recurso se mantiene el último dato visible.
  const sameResource = result?.key.startsWith(`${resourceKey}|`) ?? false;
  const last = sameResource ? (result?.data ?? null) : null;

  return {
    data: current?.data ?? last,
    error: current?.error ?? null,
    forbidden: result?.forbidden ?? false,
    notFound: current?.notFound ?? false,
    loading: current === null,
    reload,
  };
}
