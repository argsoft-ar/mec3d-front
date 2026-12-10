import type { TextProps } from "./Text.types";
import "./Text.css";

/** Texto tipográfico con tamaño/color/peso del sistema (hints, contadores, montos, fechas). */
function Text({
  children,
  as: Root = "span",
  size = "sm",
  tone = "secondary",
  weight = "normal",
  align,
  dateTime,
  title,
  role,
  icon,
  className = "",
}: Readonly<TextProps>) {
  const classes = [
    "text",
    `text--${size}`,
    `text--${tone}`,
    `text--${weight}`,
    align ? `text--align-${align}` : "",
    icon ? "text--with-icon" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Root
      className={classes}
      dateTime={Root === "time" ? dateTime : undefined}
      title={title}
      role={role}
    >
      {icon && (
        <span className="text__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </Root>
  );
}

export default Text;
