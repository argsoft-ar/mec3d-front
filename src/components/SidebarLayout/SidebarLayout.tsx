import type { SidebarLayoutProps } from "./SidebarLayout.types";
import "./SidebarLayout.css";

/** Dos columnas: lateral fija + contenido (se apilan en mobile, con separador). */
function SidebarLayout({
  sidebar,
  children,
  sidebarLabel,
  contentLabel,
  className = "",
}: Readonly<SidebarLayoutProps>) {
  return (
    <div className={`sidebar-layout ${className}`.trim()}>
      <aside className="sidebar-layout__sidebar" aria-label={sidebarLabel}>
        {sidebar}
      </aside>
      <section className="sidebar-layout__content" aria-label={contentLabel}>
        {children}
      </section>
    </div>
  );
}

export default SidebarLayout;
