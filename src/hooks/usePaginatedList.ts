import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../services/http.client";
import { mergeUniqueById } from "../utils/pagination.util";
import type { Identifiable, PageFetcher } from "../interfaces";

const DEFAULT_ERROR = "No se pudo cargar el listado";

export interface UsePaginatedListOptions<T> {
  /** Trae una página (1-based). Se lee siempre la última versión: no hace falta memoizarlo. */
  fetcher: PageFetcher<T>;
  /** Tamaño de página. */
  limit: number;
  /** Identifica los filtros: si cambia, la lista se resetea y se pide la página 1. */
  resetKey?: string;
  /** false = no pide nada (p. ej. sin sesión). */
  enabled?: boolean;
  /** Mensaje si el error no trae uno del backend. */
  errorMessage?: string;
}

export interface PaginatedListResult<T extends Identifiable> {
  items: T[];
  /** Total informado por el backend (meta.total). */
  total: number;
  /** Cargando la primera página (lista vacía mientras tanto). */
  loading: boolean;
  /** Cargando una página adicional. */
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  /** Pide la página siguiente; no hace nada si ya hay una en curso o no hay más. */
  loadMore: () => void;
  /**
   * Reintenta tras un error: sin elementos recarga la página 1; con elementos limpia el
   * error para que el scroll infinito vuelva a pedir la página siguiente.
   */
  retry: () => void;
  /** Descarta lo cargado y vuelve a pedir la página 1. */
  reload: () => void;
  /** Modifica los elementos cargados localmente (no toca `total`). */
  setItems: (updater: (prev: T[]) => T[]) => void;
  /** Quita un elemento cargado y descuenta el total. */
  removeItem: (id: T["id"]) => void;
}

interface ListState<T> {
  /** Clave de la lista a la que pertenece este estado. */
  key: string;
  items: T[];
  total: number;
  page: number;
  totalPages: number;
  error: string | null;
}

/**
 * Lista paginada en servidor que acumula páginas (scroll infinito / "cargar más").
 * Ignora respuestas viejas (AbortController por pedido), evita loadMore concurrentes y
 * deduplica por `id` (los elementos pueden correrse de página entre pedidos).
 */
export function usePaginatedList<T extends Identifiable>({
  fetcher,
  limit,
  resetKey = "",
  enabled = true,
  errorMessage = DEFAULT_ERROR,
}: UsePaginatedListOptions<T>): PaginatedListResult<T> {
  const [reloadToken, setReloadToken] = useState(0);
  const [state, setState] = useState<ListState<T> | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetcherRef = useRef(fetcher);
  const errorMessageRef = useRef(errorMessage);
  const moreControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetcherRef.current = fetcher;
    errorMessageRef.current = errorMessage;
  });

  const listKey = `${resetKey}|${limit}|${reloadToken}`;

  // Primera página: se repite cada vez que cambian los filtros, el límite o se recarga.
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetcherRef
      .current(1, limit, controller.signal)
      .then(({ data, meta }) => {
        if (controller.signal.aborted) return;
        setState({
          key: listKey,
          items: mergeUniqueById([], data),
          total: meta.total,
          page: meta.page,
          totalPages: meta.totalPages,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key: listKey,
          items: [],
          total: 0,
          page: 0,
          totalPages: 0,
          error: getErrorMessage(error, errorMessageRef.current),
        });
      });
    return () => {
      controller.abort();
      // Un "cargar más" de la lista anterior ya no aplica.
      moreControllerRef.current?.abort();
    };
  }, [listKey, limit, enabled]);

  const current = enabled && state?.key === listKey ? state : null;
  const hasMore =
    current !== null &&
    current.error === null &&
    current.page < current.totalPages;

  const loadMore = useCallback(() => {
    if (!current || moreControllerRef.current) return;
    if (current.page >= current.totalPages) return;

    const controller = new AbortController();
    moreControllerRef.current = controller;
    setLoadingMore(true);
    const nextPage = current.page + 1;
    const key = current.key;

    fetcherRef
      .current(nextPage, limit, controller.signal)
      .then(({ data, meta }) => {
        if (controller.signal.aborted) return;
        setState((prev) =>
          prev?.key === key
            ? {
                ...prev,
                items: mergeUniqueById(prev.items, data),
                total: meta.total,
                // Página vacía (se borraron elementos): no hay más que pedir.
                page: data.length === 0 ? meta.totalPages : nextPage,
                totalPages: meta.totalPages,
                error: null,
              }
            : prev,
        );
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState((prev) =>
          prev?.key === key
            ? {
                ...prev,
                error: getErrorMessage(error, errorMessageRef.current),
              }
            : prev,
        );
      })
      .finally(() => {
        if (moreControllerRef.current !== controller) return;
        moreControllerRef.current = null;
        setLoadingMore(false);
      });
  }, [current, limit]);

  const retry = useCallback(() => {
    if (!current) return;
    if (current.items.length === 0) {
      setReloadToken((t) => t + 1);
      return;
    }
    // Error en una página intermedia: se limpia y se reintenta esa página.
    setState((prev) => (prev ? { ...prev, error: null } : prev));
  }, [current]);

  const reload = useCallback(() => setReloadToken((t) => t + 1), []);

  const setItems = useCallback((updater: (prev: T[]) => T[]) => {
    setState((prev) => (prev ? { ...prev, items: updater(prev.items) } : prev));
  }, []);

  const removeItem = useCallback((id: T["id"]) => {
    setState((prev) => {
      if (!prev || !prev.items.some((item) => item.id === id)) return prev;
      return {
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
        total: Math.max(0, prev.total - 1),
      };
    });
  }, []);

  return {
    items: current?.items ?? [],
    total: current?.total ?? 0,
    loading: enabled && current === null,
    loadingMore: current !== null && loadingMore,
    hasMore,
    error: current?.error ?? null,
    loadMore,
    retry,
    reload,
    setItems,
    removeItem,
  };
}
