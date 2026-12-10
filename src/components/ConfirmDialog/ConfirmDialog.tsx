import type React from "react";
import { Trash2, AlertTriangle, Info } from "lucide-react";
import Button from "../Button/Button";
import ButtonGroup from "../ButtonGroup/ButtonGroup";
import Dialog from "../Dialog/Dialog";
import type { DialogTone } from "../Dialog/Dialog.types";
import KeyValueList from "../KeyValueList/KeyValueList";
import type { ConfirmDialogProps } from "./ConfirmDialog.types";

const VARIANT_ICON: Record<DialogTone, React.ReactNode> = {
  danger: <Trash2 size={28} />,
  warning: <AlertTriangle size={28} />,
  info: <Info size={28} />,
};

/** Diálogo de confirmación (cancelar / confirmar) construido sobre `Dialog`. */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "info",
  icon,
  loading = false,
  confirmDisabled = false,
  details,
  children,
  contentLayout = "default",
  hideCancel = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const hasDetails = details !== undefined && details.length > 0;
  return (
    <Dialog
      open={open}
      title={title}
      onClose={onCancel}
      closeLabel={cancelLabel}
      tone={variant}
      icon={icon === undefined ? VARIANT_ICON[variant] : icon}
      description={message}
      contentLayout={hasDetails ? "stack" : contentLayout}
      actions={
        <ButtonGroup align="center">
          {!hideCancel && (
            <Button
              title={cancelLabel}
              variant="primary"
              onClick={onCancel}
              disabled={loading}
            />
          )}
          <Button
            title={confirmLabel}
            variant={variant === "danger" ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
            disabled={loading || confirmDisabled}
          />
        </ButtonGroup>
      }
    >
      {(hasDetails || children) && (
        <>
          {hasDetails && (
            <KeyValueList
              items={details}
              layout="justified"
              emphasis="strong"
            />
          )}
          {children}
        </>
      )}
    </Dialog>
  );
}
