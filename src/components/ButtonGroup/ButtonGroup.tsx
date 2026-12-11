import Button from "../Button/Button";
import type { ButtonGroupProps } from "./ButtonGroup.types";
import "./ButtonGroup.css";

/** Grupo de acciones (fila o columna) con alineación y espaciado consistentes. */
function ButtonGroup({
  items,
  children,
  direction = "row",
  align = "start",
  gap = "md",
  stackOnMobile = false,
  ariaLabel,
  className = "",
}: Readonly<ButtonGroupProps>) {
  if ((!items || items.length === 0) && !children) return null;

  const classes = [
    "button-group",
    `button-group--${direction}`,
    `button-group--align-${align}`,
    `button-group--gap-${gap}`,
    stackOnMobile ? "button-group--stack-mobile" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // Con nombre accesible el grupo es un <fieldset> nativo (rol "group"); sin nombre, contenedor neutro.
  const Root = ariaLabel ? "fieldset" : "div";

  return (
    <Root className={classes} aria-label={ariaLabel}>
      {items?.map(({ key, ...buttonProps }) => (
        <Button key={key} {...buttonProps} />
      ))}
      {children}
    </Root>
  );
}

export default ButtonGroup;
