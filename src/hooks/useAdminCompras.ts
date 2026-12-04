import { useCallback, useMemo, useState } from "react";
import { adminService } from "../services/admin.service";
import { useAdminPaginated } from "./useAdminPaginated";
import { useDebouncedValue } from "./useDebouncedValue";
import { rangoFechasQuery, validarRangoFechas } from "../utils/fecha.util";
import { esEstadoCompra, esTipoCompra } from "../utils/estado.util";
import { MAX_BUSQUEDA_ADMIN } from "../interfaces";
import type {
  AdminListParams,
  CompraAdminFiltros,
  EstadoCompra,
  TipoCompra,
} from "../interfaces";

const COMPRAS_ERROR = "No se pudieron cargar las compras";

/** Listado de GET /admin/compras con búsqueda (debounce) y filtros en servidor. */
export function useAdminCompras() {
  const [q, setQRaw] = useState("");
  const [estado, setEstadoRaw] = useState<EstadoCompra | "">("");
  const [tipo, setTipoRaw] = useState<TipoCompra | "">("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const qDebounced = useDebouncedValue(q.trim());
  const rango = rangoFechasQuery(desde, hasta);

  const filtros = useMemo<CompraAdminFiltros>(
    () => ({
      q: qDebounced || undefined,
      estado: estado || undefined,
      tipo: tipo || undefined,
      desde: rango.desde,
      hasta: rango.hasta,
    }),
    [qDebounced, estado, tipo, rango.desde, rango.hasta],
  );

  const fetcher = useCallback(
    (params: AdminListParams) => adminService.listarCompras(params, filtros),
    [filtros],
  );
  const filterKey = `compras:${JSON.stringify(filtros)}`;
  const lista = useAdminPaginated(fetcher, filterKey, COMPRAS_ERROR);

  const setQ = useCallback(
    (value: string) => setQRaw(value.slice(0, MAX_BUSQUEDA_ADMIN)),
    [],
  );
  const setEstado = useCallback(
    (value: string) => setEstadoRaw(esEstadoCompra(value) ? value : ""),
    [],
  );
  const setTipo = useCallback(
    (value: string) => setTipoRaw(esTipoCompra(value) ? value : ""),
    [],
  );

  const limpiarFiltros = useCallback(() => {
    setQRaw("");
    setEstadoRaw("");
    setTipoRaw("");
    setDesde("");
    setHasta("");
  }, []);

  return {
    ...lista,
    q,
    estado,
    tipo,
    desde,
    hasta,
    rangoError: validarRangoFechas(desde, hasta),
    hayFiltros: Boolean(q || estado || tipo || desde || hasta),
    setQ,
    setEstado,
    setTipo,
    setDesde,
    setHasta,
    limpiarFiltros,
  };
}
