import { NavLink } from "react-router-dom";
import Badge from "../Badge/Badge";
import type { NavTabsProps } from "./NavTabs.types";
import "./NavTabs.css";

function linkClassName({ isActive }: { isActive: boolean }): string {
  return `nav-tabs__link${isActive ? " nav-tabs__link--active" : ""}`;
}

function NavTabs({
  items,
  ariaLabel,
  variant = "underline",
  size = "medium",
  className = "",
}: Readonly<NavTabsProps>) {
  return (
    <nav
      className={`nav-tabs nav-tabs--${variant} nav-tabs--${size} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <ul className="nav-tabs__list">
        {items.map((item) => (
          <li key={item.path} className="nav-tabs__item">
            <NavLink to={item.path} end={item.end} className={linkClassName}>
              {item.icon && (
                <span className="nav-tabs__icon" aria-hidden="true">
                  {item.icon}
                </span>
              )}
              <span className="nav-tabs__label">{item.label}</span>
              {item.badgeCount !== undefined && (
                <Badge
                  count={item.badgeCount}
                  variant="primary"
                  ariaLabel={item.badgeLabel}
                />
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default NavTabs;
