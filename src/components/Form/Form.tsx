import type React from "react";
import "./Form.css";

interface FormProps {
  children: React.ReactNode;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  id?: string;
  columns?: 1 | 2;
  /**
   * `grid` (default): campos en columnas (`columns`).
   * `inline`: campos y botones en una fila alineados abajo; los campos se estiran
   * (p. ej. select + botón "Agregar").
   */
  layout?: "grid" | "inline";
  className?: string;
}

function Form({
  children,
  onSubmit = (e) => e.preventDefault(),
  id,
  columns = 1,
  layout = "grid",
  className = "",
}: Readonly<FormProps>) {
  const layoutClass =
    layout === "inline" ? "form--inline" : `form--cols-${columns}`;

  return (
    <form
      id={id}
      className={`form ${layoutClass} ${className}`.trim()}
      onSubmit={onSubmit}
      noValidate
    >
      {children}
    </form>
  );
}

export default Form;
