import { Link } from "react-router-dom";
import type { NavListItem, NavListProps } from "./NavList.types";
import "./NavList.css";

function itemClassName(item: NavListItem): string {
  return [
    "nav-list__link",
    item.active ? "nav-list__link--active" : "",
    item.emphasized ? "nav-list__link--emphasized" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Lista vertical de enlaces con título, contenido a la derecha y líneas secundarias. */
function NavList({
  items,
  emptyText,
  ariaLabel,
  className = "",
}: Readonly<NavListProps>) {
  return (
    <nav className={`nav-list ${className}`.trim()} aria-label={ariaLabel}>
      <ul className="nav-list__items">
        {items.length === 0 && emptyText && (
          <li className="nav-list__empty">{emptyText}</li>
        )}
        {items.map((item) => (
          <li key={item.key}>
            <Link
              className={itemClassName(item)}
              to={item.to}
              state={item.state}
              aria-current={item.active ? "page" : undefined}
            >
              <span className="nav-list__header">
                <span className="nav-list__title">{item.title}</span>
                {item.trailing}
              </span>
              {item.highlight && (
                <span className="nav-list__highlight">{item.highlight}</span>
              )}
              {item.description && (
                <span className="nav-list__description">
                  {item.description}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default NavList;
