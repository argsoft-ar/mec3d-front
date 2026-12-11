import type React from "react";
import type { DialogTone } from "../Dialog/Dialog.types";

/** Evento de cambio que emite `FormField`. */
export type PromptDialogChangeEvent = React.ChangeEvent<
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
>;

export interface PromptDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly message: string;
  /** Etiqueta del campo de texto libre. */
  readonly fieldLabel: string;
  readonly value: string;
  readonly onChange: (e: PromptDialogChangeEvent) => void;
  /** Largo máximo; se muestra el contador `n/max`. */
  readonly maxLength: number;
  /** `name` del textarea (y base de su id). Default: "prompt". */
  readonly fieldName?: string;
  readonly placeholder?: string;
  readonly error?: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  /** Default: "warning". */
  readonly variant?: DialogTone;
  readonly loading?: boolean;
  readonly confirmDisabled?: boolean;
  /** Campos extra (p. ej. un select) que se muestran sobre el texto libre. */
  readonly children?: React.ReactNode;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}
