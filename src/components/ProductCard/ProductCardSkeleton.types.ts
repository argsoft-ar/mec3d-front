import type { Ref } from "react";

export interface ProductCardSkeletonProps {
  /** Cantidad de placeholders a renderizar como hermanos (default 1). */
  count?: number;
  /**
   * Ref del primer placeholder: permite usarlo como sentinel de scroll infinito
   * (p. ej. el callback ref de useInfiniteScroll).
   */
  ref?: Ref<HTMLDivElement>;
  className?: string;
}
