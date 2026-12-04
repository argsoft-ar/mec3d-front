import type React from "react";
import type { CardVariant } from "../../types";

export interface CardProps {
  title?: string;
  icon?: React.ReactNode;
  text?: string;
  list?: string[];
  footer?: React.ReactNode;
  children?: React.ReactNode;
  variant?: CardVariant;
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
  /** Nivel del encabezado del título (`h2`–`h4`). Default: 3. */
  headingLevel?: 2 | 3 | 4;
  /**
   * Contenido alineado a la derecha del encabezado (filtros, botones).
   * Fuerza el encabezado aunque no haya `title`/`icon`. No usar junto a
   * `onClick` (no se anidan controles dentro de un `<button>`).
   * @example actions={<Button title="Pagar lote" />}
   */
  actions?: React.ReactNode;
}
