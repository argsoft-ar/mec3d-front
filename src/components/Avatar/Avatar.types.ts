export interface AvatarProps {
  /** Texto corto a mostrar (iniciales). */
  initials: string;
  /** Tamaño. Default: "md". sm = 48px, md = 72px. */
  size?: "sm" | "md";
  /**
   * Nombre completo que abrevian las iniciales (se expone con `<abbr title>`); si se
   * omite el avatar es decorativo (el nombre ya está en texto).
   */
  label?: string;
  className?: string;
}
