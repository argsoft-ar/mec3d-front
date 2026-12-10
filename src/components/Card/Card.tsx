import { useId } from "react";
import type { CardProps } from "./Card.types";
import "./Card.css";

/**
 * Superficie genérica: encabezado (ícono, título, subtítulo, meta, acciones),
 * texto, lista, cuerpo libre, pie y un slot `media` opcional (arriba o al inicio).
 * No conoce el dominio: todo el contenido llega por props/children.
 */
function Card({
  title,
  subtitle,
  meta,
  icon,
  text,
  list,
  footer,
  footerAlign = "end",
  footerDivider = true,
  children,
  variant = "default",
  size = "md",
  className = "",
  onClick,
  disableHover = false,
  bodyClassName,
  as = "div",
  headingLevel = 3,
  actions,
  media,
  mediaPosition = "top",
  mediaSize = "md",
  mediaOverlay = false,
  titleLines,
  textLines,
  fullHeight = false,
  selected,
  tone,
  width = "auto",
}: Readonly<CardProps>) {
  const titleId = useId();
  const isClickable = typeof onClick === "function";
  const Root = isClickable ? "button" : as;
  const Heading = `h${headingLevel}` as const;
  const isLabelledRegion = !isClickable && as !== "div" && Boolean(title);
  const hasHeading = Boolean(title || subtitle || meta);

  const rootClasses = [
    "card",
    `card--${variant}`,
    size === "md" ? "" : `card--${size}`,
    isClickable ? "card--clickable" : "",
    disableHover ? "card--no-hover" : "",
    media ? `card--media-${mediaPosition} card--media-${mediaSize}` : "",
    fullHeight ? "card--full-height" : "",
    selected ? "card--selected" : "",
    tone ? `card--tone-${tone}` : "",
    width === "narrow" ? "card--narrow" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const footerClasses = [
    "card__footer",
    `card__footer--${footerAlign}`,
    footerDivider ? "" : "card__footer--plain",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {(icon || hasHeading || actions) && (
        <div
          className={`card__header${actions ? " card__header--with-actions" : ""}`}
        >
          {icon && <span className="card__icon">{icon}</span>}
          {hasHeading && (
            <div className="card__heading">
              {title && (
                <Heading
                  id={titleId}
                  className={`card__title${titleLines ? ` card__title--lines-${titleLines}` : ""}`}
                  title={titleLines ? title : undefined}
                >
                  {title}
                </Heading>
              )}
              {subtitle && <p className="card__subtitle">{subtitle}</p>}
              {meta && <div className="card__meta">{meta}</div>}
            </div>
          )}
          {actions && <div className="card__actions">{actions}</div>}
        </div>
      )}

      {text && (
        <p
          className={`card__text${textLines ? ` card__text--lines-${textLines}` : ""}`}
        >
          {text}
        </p>
      )}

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

      {footer && <div className={footerClasses}>{footer}</div>}
    </>
  );

  return (
    <Root
      type={isClickable ? "button" : undefined}
      className={rootClasses}
      onClick={onClick}
      aria-pressed={
        isClickable && selected !== undefined ? selected : undefined
      }
      aria-labelledby={isLabelledRegion ? titleId : undefined}
    >
      {media ? (
        <>
          <div
            className={`card__media${mediaOverlay ? " card__media--overlay" : ""}`}
          >
            {media}
          </div>
          <div className="card__content">{content}</div>
        </>
      ) : (
        content
      )}
    </Root>
  );
}

export default Card;
