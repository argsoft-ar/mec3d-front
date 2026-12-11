import type { ReactNode } from "react";

export interface MediaFrameProps {
  /** Imagen, visor 3D u otro medio. Si se omite se muestra `placeholder`. */
  children?: ReactNode;
  /** Texto cuando no hay medio disponible. */
  placeholder?: string;
  /**
   * Alto del marco: `md` 420px (320px en mobile), `lg` 500px, `auto` según el contenido.
   * Default: "md".
   */
  height?: "md" | "lg" | "auto";
  /** Ajuste de imágenes: `contain` (sin recortar) o `cover` (recorta). Default: "contain". */
  fit?: "contain" | "cover";
  className?: string;
}
