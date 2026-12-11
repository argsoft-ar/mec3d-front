import { useCallback, useMemo, useState } from "react";
import { adminService } from "../services/admin.service";
import { useAdminPaginated } from "./useAdminPaginated";
import { useDebouncedValue } from "./useDebouncedValue";
import { rangoFechasQuery, validarRangoFechas } from "../utils/fecha.util";
import { MAX_REFERENCIA_PAYOUT } from "../interfaces";
import type {
  AdminListParams,
  PayoutHistorialFiltros,
  UsuarioRefConUsername,
} from "../interfaces";

const HISTORIAL_ERROR = "No se pudo cargar el historial de transferencias";

/** GET /admin/payouts/historial con filtros de referencia, vendedor y fechas de pago. */
export function useHistorialPayouts() {
  const [referencia, setReferencia] = useState("");
  const [vendedor, setVendedor] = useState<UsuarioRefConUsername | null>(null);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const referenciaDebounced = useDebouncedValue(referencia.trim());
  const rango = rangoFechasQuery(desde, hasta);

  const filtros = useMemo<PayoutHistorialFiltros>(
    () => ({
      referencia: referenciaDebounced || undefined,
      usuarioId: vendedor?.id,
      desde: rango.desde,
      hasta: rango.hasta,
    }),
    [referenciaDebounced, vendedor, rango.desde, rango.hasta],
  );

  const fetcher = useCallback(
    (params: AdminListParams) =>
      adminService.listarHistorialPayouts(params, filtros),
    [filtros],
  );
  const lista = useAdminPaginated(
    fetcher,
    `payouts:historial:${JSON.stringify(filtros)}`,
    HISTORIAL_ERROR,
  );

  const changeReferencia = useCallback(
    (value: string) => setReferencia(value.slice(0, MAX_REFERENCIA_PAYOUT)),
    [],
  );

  return {
    ...lista,
    referencia,
    vendedor,
    desde,
    hasta,
    rangoError: validarRangoFechas(desde, hasta),
    setReferencia: changeReferencia,
    setVendedor,
    setDesde,
    setHasta,
  };
}
