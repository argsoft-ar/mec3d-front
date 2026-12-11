import type { Ref } from "react";

/** Ancho relativo del bloque (clases, sin estilos inline). */
export type SkeletonWidth = "full" | "3/4" | "3/5" | "2/5" | "1/3" | "1/4";

/** Alto/forma del bloque: línea de texto, título, línea de meta o media. */
export type SkeletonShape = "text" | "title" | "meta" | "media";

export interface SkeletonProps {
  /** Forma del bloque. Default: "text". */
  shape?: SkeletonShape;
  /** Ancho. Default: "full". */
  width?: SkeletonWidth;
  className?: string;
}

export interface SkeletonCardProps {
  /** Cantidad de placeholders a renderizar como hermanos (default 1). */
  count?: number;
  /**
   * Ref del primer placeholder: permite usarlo como sentinel de scroll infinito
   * (p. ej. el callback ref de useInfiniteScroll).
   */
  ref?: Ref<HTMLDivElement>;
  /** Reserva el área de media superior. Default: true. */
  media?: boolean;
  /** Líneas de texto bajo el título. Default: 2. */
  lines?: number;
  /** Línea de metadatos (rating, etiquetas). Default: true. */
  meta?: boolean;
  /** Fila de pie con dos bloques. Default: true. */
  footer?: boolean;
  className?: string;
}
