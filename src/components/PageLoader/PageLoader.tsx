import type { Ref } from "react";
import "./PageLoader.css";

interface PageLoaderProps {
  label?: string;
  /** Ref del contenedor: permite usarlo como sentinel de scroll infinito. */
  ref?: Ref<HTMLOutputElement>;
}

export default function PageLoader({
  label = "Cargando...",
  ref,
}: Readonly<PageLoaderProps>) {
  return (
    <output ref={ref} className="page-loader" aria-label={label}>
      <div className="page-loader__spinner" aria-hidden="true" />
      <span className="page-loader__label">{label}</span>
    </output>
  );
}
