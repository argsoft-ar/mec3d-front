import type { StackProps } from "./Stack.types";
import "./Stack.css";

/** Contenedor flex de layout (columna o fila) con espaciado del sistema. */
function Stack({
  children,
  direction = "column",
  gap = "md",
  align,
  justify = "start",
  wrap = false,
  as: Root = "div",
  ariaLabel,
  className = "",
}: Readonly<StackProps>) {
  const resolvedAlign = align ?? (direction === "row" ? "center" : "stretch");
  const classes = [
    "stack",
    `stack--${direction}`,
    `stack--gap-${gap}`,
    `stack--align-${resolvedAlign}`,
    `stack--justify-${justify}`,
    wrap ? "stack--wrap" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Root className={classes} aria-label={ariaLabel}>
      {children}
    </Root>
  );
}

export default Stack;
