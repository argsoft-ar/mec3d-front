import { Children, isValidElement } from "react";
import type { GridProps } from "./Grid.types";
import "./Grid.css";

/** Grilla responsive para colecciones de cards (auto-fill por ancho mínimo o columnas fijas). */
function Grid({
  children,
  minItemWidth = "md",
  columns,
  gap = "lg",
  as: Root = "div",
  ariaLabel,
  className = "",
}: Readonly<GridProps>) {
  const layoutClass = columns
    ? `grid--cols-${columns}`
    : `grid--auto-${minItemWidth}`;
  const items =
    Root === "ul"
      ? Children.toArray(children).map((child, index) => (
          <li
            key={
              isValidElement(child) && child.key !== null ? child.key : index
            }
            className="grid__item"
          >
            {child}
          </li>
        ))
      : children;
  return (
    <Root
      className={`grid ${layoutClass} grid--gap-${gap} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      {items}
    </Root>
  );
}

export default Grid;
