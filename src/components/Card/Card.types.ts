import type React from "react";
import type { CardVariant } from "../../types";

/** Posición del slot `media`: arriba a sangre (grillas de catálogo) o al inicio (filas/listas). */
export type CardMediaPosition = "top" | "start";

/** Tamaño del slot `media`. En `start`: sm = miniatura, md = 6rem, lg = imagen destacada. */
export type CardMediaSize = "sm" | "md" | "lg";

/** Densidad de la card: padding, tamaño del título y de la miniatura. */
export type CardSize = "sm" | "md" | "lg";

/** Alineación del contenido del pie. */
export type CardFooterAlign = "start" | "end" | "between";

export interface CardProps {
  /** Título de la card (encabezado `h{headingLevel}`). */
  title?: string;
  /** Línea secundaria bajo el título (texto o nodos). */
  subtitle?: React.ReactNode;
  /**
   * Fila de metadatos bajo el título/subtítulo (etiquetas, rating, fechas…).
   * @example meta={<TagList items={["PLA", "PETG"]} size="sm" />}
   */
  meta?: React.ReactNode;
  /** Ícono a la izquierda del título. */
  icon?: React.ReactNode;
  /** Párrafo descriptivo. */
  text?: string;
  /** Lista simple de textos. */
  list?: string[];
  footer?: React.ReactNode;
  /** Alineación del pie. Default: "end". */
  footerAlign?: CardFooterAlign;
  /** Muestra el separador superior del pie. Default: true. */
  footerDivider?: boolean;
  children?: React.ReactNode;
  variant?: CardVariant;
  /** Densidad. Default: "md". */
  size?: CardSize;
  className?: string;
  onClick?: () => void;
  disableHover?: boolean;
  bodyClassName?: string;
  /**
   * Elemento raíz semántico cuando la card no es clickeable. Default: "div".
   * Con "section"/"article" y `title`, la región queda etiquetada por el título
   * (`aria-labelledby`). Se ignora si se pasa `onClick` (la raíz es `<button>`).
   * @example <Card as="section" variant="section" title="Disputas">…</Card>
   */
  as?: "div" | "section" | "article";
  /** Nivel del encabezado del título (`h1`–`h4`). Default: 3. */
  headingLevel?: 1 | 2 | 3 | 4;
  /**
   * Contenido alineado a la derecha del encabezado (filtros, botones, estado).
   * Fuerza el encabezado aunque no haya `title`/`icon`. No usar controles junto a
   * `onClick` (no se anidan controles dentro de un `<button>`).
   * @example actions={<Button title="Pagar lote" />}
   */
  actions?: React.ReactNode;
  /**
   * Imagen/miniatura/avatar de la card. El consumidor provee el nodo (p. ej. `<img alt="…">`).
   * @example media={<img src={url} alt={titulo} />}
   */
  media?: React.ReactNode;
  /** Posición del `media`. Default: "top". */
  mediaPosition?: CardMediaPosition;
  /** Tamaño del `media`. Default: "md". */
  mediaSize?: CardMediaSize;
  /** Degradado inferior sobre el `media` (mejora el contraste con fotos). Default: false. */
  mediaOverlay?: boolean;
  /** Corta el título a N líneas (con `title` nativo para ver el texto completo). */
  titleLines?: 1 | 2;
  /** Corta `text` a N líneas y reserva su alto (grillas parejas). */
  textLines?: 2 | 3;
  /** Ocupa el alto del contenedor (celdas de grilla) y empuja el pie al final. Default: false. */
  fullHeight?: boolean;
  /**
   * Estado seleccionado (cards clickeables que funcionan como toggle): resalta el
   * borde y expone `aria-pressed` en el `<button>` raíz.
   */
  selected?: boolean;
  /** Color semántico del borde (resultados, estados). */
  tone?: "success" | "warning" | "danger" | "info";
  /** Ancho máximo: `narrow` limita a 640px (mensajes/resultados). Default: "auto". */
  width?: "auto" | "narrow";
}

/** Props (con defaults ya aplicados) que determinan las clases de la raíz de la card. */
export type CardRootClassOptions = Pick<
  CardProps,
  | "variant"
  | "size"
  | "disableHover"
  | "media"
  | "mediaPosition"
  | "mediaSize"
  | "fullHeight"
  | "selected"
  | "tone"
  | "width"
  | "className"
> & { isClickable: boolean };

/** Props (con defaults ya aplicados) que determinan las clases del pie. */
export type CardFooterClassOptions = Pick<
  CardProps,
  "footerAlign" | "footerDivider"
>;
