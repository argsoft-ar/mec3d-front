import type React from "react";
import type { DialogTone } from "../Dialog/Dialog.types";

/** Fila etiqueta/valor del resumen del diálogo. */
export interface ConfirmDialogDetail {
  label: string;
  value: string;
}

export interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly message: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  /** Tono: define el ícono y, con "danger", el color del botón de confirmar. Default: "info". */
  readonly variant?: DialogTone;
  /** Reemplaza el ícono por defecto del tono (`null` lo oculta). */
  readonly icon?: React.ReactNode;
  readonly loading?: boolean;
  readonly confirmDisabled?: boolean;
  /** Filas etiqueta/valor entre el mensaje y los hijos. */
  readonly details?: ConfirmDialogDetail[];
  /** Contenido extra (p. ej. un campo) entre el mensaje y las acciones. */
  readonly children?: React.ReactNode;
  /**
   * "stack" apila varios hijos (campos de formulario, avisos) en columna con gap y alineados a
   * la izquierda. Default: "default" (contenido tal cual).
   */
  readonly contentLayout?: "default" | "stack";
  /** Oculta el botón de cancelar (diálogos informativos de una sola acción). Default: false. */
  readonly hideCancel?: boolean;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}
