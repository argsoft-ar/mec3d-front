import { useEffect, useRef, useState } from "react";

const DEFAULT_ROOT_MARGIN = "300px";

export interface UseInfiniteScrollOptions {
  /** Hay más páginas para pedir. */
  hasMore: boolean;
  /** Hay un pedido en curso (primera página o siguiente): no se observa mientras tanto. */
  loading: boolean;
  /** Se invoca cuando el sentinel entra en el viewport (ampliado por `rootMargin`). */
  onLoadMore: () => void;
  /** Margen alrededor del viewport para anticipar la carga. */
  rootMargin?: string;
  /** false = no observa. */
  enabled?: boolean;
}

/**
 * Scroll infinito basado en IntersectionObserver (viewport): funciona igual con touch y
 * mouse, sin listeners de scroll. Devuelve un callback ref para el elemento sentinel.
 *
 * El observer se recrea cada vez que termina una carga: `observe()` siempre emite una
 * primera notificación, así que si el sentinel sigue visible (pantallas altas o páginas
 * cortas) se pide la página siguiente sin esperar otro scroll.
 */
export function useInfiniteScroll({
  hasMore,
  loading,
  onLoadMore,
  rootMargin = DEFAULT_ROOT_MARGIN,
  enabled = true,
}: UseInfiniteScrollOptions): (node: Element | null) => void {
  const [node, setNode] = useState<Element | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  });

  useEffect(() => {
    if (!enabled || !node || !hasMore || loading) return;
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Los loadMore concurrentes los descarta usePaginatedList.
        if (entries.some((entry) => entry.isIntersecting))
          onLoadMoreRef.current();
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, node, hasMore, loading, rootMargin]);

  return setNode;
}
