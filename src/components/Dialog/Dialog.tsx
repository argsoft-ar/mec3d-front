import { useEffect, useId } from "react";
import type { DialogProps } from "./Dialog.types";
import "./Dialog.css";

/**
 * Diálogo modal genérico: overlay, cierre con Escape/clic afuera, encabezado
 * (ícono, título, descripción), contenido libre y pie de acciones.
 */
function Dialog({
  open,
  title,
  onClose,
  icon,
  tone = "info",
  description,
  children,
  contentLayout = "default",
  actions,
  size = "sm",
  closeLabel = "Cerrar",
  className = "",
}: Readonly<DialogProps>) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="dialog-overlay">
      <button
        type="button"
        className="dialog-backdrop"
        aria-label={closeLabel}
        tabIndex={-1}
        onClick={onClose}
      />
      <dialog
        className={`dialog dialog--${tone} dialog--${size} ${className}`.trim()}
        aria-labelledby={titleId}
        open
      >
        {icon && (
          <div className="dialog__icon" aria-hidden="true">
            {icon}
          </div>
        )}
        <h2 id={titleId} className="dialog__title">
          {title}
        </h2>
        {description && <p className="dialog__description">{description}</p>}
        {children && (
          <div
            className={`dialog__content${contentLayout === "stack" ? " dialog__content--stack" : ""}`}
          >
            {children}
          </div>
        )}
        {actions && <div className="dialog__actions">{actions}</div>}
      </dialog>
    </div>
  );
}

export default Dialog;
