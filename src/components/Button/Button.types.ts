import type React from "react";
import type { ButtonVariant, ButtonSize } from "../../types";

export interface ButtonProps {
  title?: string;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  onClick?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  type?: "button" | "submit" | "reset";
  className?: string;
  /**
   * Ruta interna: renderiza un `<Link>` de react-router con el aspecto del botón
   * (navegación real, abrible en otra pestaña). Ignora `type`; con `disabled`
   * o `loading` se renderiza como botón deshabilitado.
   * @example <Button title="Ver mis compras" variant="outline" to="/account/purchases" />
   */
  to?: string;
}
