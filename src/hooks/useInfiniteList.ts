import { usePaginatedList } from "./usePaginatedList";
import type {
  PaginatedListResult,
  UsePaginatedListOptions,
} from "./usePaginatedList";
import { useInfiniteScroll } from "./useInfiniteScroll";
import type { Identifiable } from "../interfaces";

export interface UseInfiniteListOptions<T> extends UsePaginatedListOptions<T> {
  /** Margen del IntersectionObserver (default 300px). */
  rootMargin?: string;
}

export interface InfiniteListResult<T extends Identifiable>
  extends PaginatedListResult<T> {
  /** Callback ref para el sentinel; renderizarlo solo mientras `hasMore`. */
  sentinelRef: (node: Element | null) => void;
}

/** usePaginatedList + useInfiniteScroll: lista acumulada que se extiende al hacer scroll. */
export function useInfiniteList<T extends Identifiable>({
  rootMargin,
  ...options
}: UseInfiniteListOptions<T>): InfiniteListResult<T> {
  const list = usePaginatedList<T>(options);
  const sentinelRef = useInfiniteScroll({
    hasMore: list.hasMore,
    loading: list.loading || list.loadingMore,
    onLoadMore: list.loadMore,
    rootMargin,
    enabled: options.enabled,
  });
  return { ...list, sentinelRef };
}
