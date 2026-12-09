import type React from "react";

export interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
  /**
   * Apila los hijos directos en columna con este espaciado (reemplaza los
   * `<div className="pagina">` con `display:flex; gap` armados en cada página).
   * Sin valor, el contenido fluye como antes.
   * @example <Layout gap="lg"><Breadcrumb /><Header /><Card variant="section" /></Layout>
   */
  gap?: "sm" | "md" | "lg";
}
