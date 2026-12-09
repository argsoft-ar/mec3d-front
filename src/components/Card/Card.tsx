import { useId } from "react";
import type { CardProps } from "./Card.types";
import "./Card.css";

function Card({
  title,
  icon,
  text,
  list,
  footer,
  children,
  variant = "default",
  className = "",
  onClick,
  disableHover = false,
  bodyClassName,
  as = "div",
  headingLevel = 3,
  actions,
}: Readonly<CardProps>) {
  const titleId = useId();
  const isClickable = typeof onClick === "function";
  const Root = isClickable ? "button" : as;
  const Heading = `h${headingLevel}` as const;
  const isLabelledRegion = !isClickable && as !== "div" && Boolean(title);

  return (
    <Root
      type={isClickable ? "button" : undefined}
      className={`card card--${variant}${isClickable ? " card--clickable" : ""}${disableHover ? " card--no-hover" : ""} ${className}`.trim()}
      onClick={onClick}
      aria-labelledby={isLabelledRegion ? titleId : undefined}
    >
      {(icon || title || actions) && (
        <div
          className={`card__header${actions ? " card__header--with-actions" : ""}`}
        >
          {icon && <span className="card__icon">{icon}</span>}
          {title && (
            <Heading id={titleId} className="card__title">
              {title}
            </Heading>
          )}
          {actions && <div className="card__actions">{actions}</div>}
        </div>
      )}

      {text && <p className="card__text">{text}</p>}

      {list && list.length > 0 && (
        <ul className="card__list">
          {list.map((item) => (
            <li key={item} className="card__list-item">
              {item}
            </li>
          ))}
        </ul>
      )}

      {children && (
        <div
          className={["card__body", bodyClassName].filter(Boolean).join(" ")}
        >
          {children}
        </div>
      )}

      {footer && <div className="card__footer">{footer}</div>}
    </Root>
  );
}

export default Card;
