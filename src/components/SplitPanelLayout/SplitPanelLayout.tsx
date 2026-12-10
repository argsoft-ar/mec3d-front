import InlineAlert from "../InlineAlert/InlineAlert";
import type { SplitPanelLayoutProps } from "./SplitPanelLayout.types";
import "./SplitPanelLayout.css";

/** Pantalla dividida: panel decorativo + tarjeta centrada con título, error, contenido y pie. */
function SplitPanelLayout({
  aside,
  logo,
  subtitle,
  title,
  error,
  children,
  footer,
  className = "",
}: Readonly<SplitPanelLayoutProps>) {
  return (
    <div className={`split-panel ${className}`.trim()}>
      {aside}

      <div className="split-panel__panel">
        <div className="split-panel__card">
          {(logo || subtitle) && (
            <div className="split-panel__header">
              {logo && <h1 className="split-panel__logo">{logo}</h1>}
              {subtitle && <p className="split-panel__subtitle">{subtitle}</p>}
            </div>
          )}

          <h2 className="split-panel__title">{title}</h2>

          {error && (
            <InlineAlert variant="danger" className="split-panel__error">
              {error}
            </InlineAlert>
          )}

          <div className="split-panel__body">{children}</div>

          {footer && <p className="split-panel__footer">{footer}</p>}
        </div>
      </div>
    </div>
  );
}

export default SplitPanelLayout;
