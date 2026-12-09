import React, { useEffect } from "react";
import { Trash2, AlertTriangle, Info } from "lucide-react";
import Button from "../Button/Button";
import "./ConfirmDialog.css";

export interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly message: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  readonly variant?: "danger" | "warning" | "info";
  readonly loading?: boolean;
  readonly confirmDisabled?: boolean;
  /** Optional list of label/value rows rendered between the message and the children */
  readonly details?: { label: string; value: string }[];
  /** Optional extra content (e.g. an input field) rendered between the message and the actions */
  readonly children?: React.ReactNode;
  /**
   * "stack" apila varios hijos (campos de formulario, avisos) en columna con gap y alineados a
   * la izquierda. Default: "default" (contenido tal cual, como antes).
   */
  readonly contentLayout?: "default" | "stack";
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

const variantIcon: Record<
  NonNullable<ConfirmDialogProps["variant"]>,
  React.ReactNode
> = {
  danger: <Trash2 size={28} />,
  warning: <AlertTriangle size={28} />,
  info: <Info size={28} />,
};

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "info",
  loading = false,
  confirmDisabled = false,
  details,
  children,
  contentLayout = "default",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const titleId = "confirm-dialog-title";

  return (
    <div className="confirm-dialog-overlay">
      <button
        type="button"
        className="confirm-dialog-backdrop"
        aria-label={cancelLabel}
        tabIndex={-1}
        onClick={onCancel}
      />
      <dialog
        className={`confirm-dialog confirm-dialog--${variant}`}
        aria-labelledby={titleId}
        open
      >
        <div className="confirm-dialog__icon">{variantIcon[variant]}</div>
        <h2 id={titleId} className="confirm-dialog__title">
          {title}
        </h2>
        <p className="confirm-dialog__message">{message}</p>
        {details && details.length > 0 && (
          <dl className="confirm-dialog__details">
            {details.map((d) => (
              <div key={d.label} className="confirm-dialog__details-row">
                <dt>{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {children && (
          <div
            className={`confirm-dialog__content${contentLayout === "stack" ? " confirm-dialog__content--stack" : ""}`}
          >
            {children}
          </div>
        )}
        <div className="confirm-dialog__actions">
          <Button
            title={cancelLabel}
            variant="primary"
            onClick={onCancel}
            disabled={loading}
          />
          <Button
            title={confirmLabel}
            variant={variant === "danger" ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
            disabled={loading || confirmDisabled}
          />
        </div>
      </dialog>
    </div>
  );
}
