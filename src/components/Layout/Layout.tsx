import type { LayoutProps } from "./Layout.types";
import "./Layout.css";

function Layout({
  children,
  className = "",
  fullWidth = false,
  gap,
}: Readonly<LayoutProps>) {
  const innerClasses = [
    "layout-inner",
    fullWidth ? "layout-inner--full" : "",
    gap ? `layout-inner--stack layout-inner--gap-${gap}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`layout-wrapper ${className}`.trim()}>
      <main className={innerClasses}>
        {children}
      </main>
    </div>
  );
}

export default Layout;
