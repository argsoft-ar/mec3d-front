import ConfirmDialog from "../ConfirmDialog/ConfirmDialog";
import FormField from "../Form/FormField";
import type { PromptDialogProps } from "./PromptDialog.types";
import "./PromptDialog.css";

/** Confirmación que pide un texto libre obligatorio (con contador de caracteres). */
function PromptDialog({
  open,
  title,
  message,
  fieldLabel,
  value,
  onChange,
  maxLength,
  fieldName = "prompt",
  placeholder,
  error,
  confirmLabel,
  cancelLabel,
  variant = "warning",
  loading,
  confirmDisabled,
  children,
  onConfirm,
  onCancel,
}: PromptDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      title={title}
      message={message}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      variant={variant}
      loading={loading}
      confirmDisabled={confirmDisabled}
      contentLayout="stack"
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      {children}
      <FormField
        label={fieldLabel}
        name={fieldName}
        type="textarea"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        error={error}
        required
        fullWidth
        hint={
          <span className="prompt-dialog__counter">
            {value.length}/{maxLength}
          </span>
        }
      />
    </ConfirmDialog>
  );
}

export default PromptDialog;
