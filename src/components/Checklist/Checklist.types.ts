export interface ChecklistItem {
  /** Texto del requisito/ítem. También se usa como key. */
  label: string;
  /** Si el ítem está cumplido (tilde y color de éxito) o pendiente (cruz, atenuado). */
  met: boolean;
}

export interface ChecklistProps {
  items: ChecklistItem[];
  /** `boxed` agrega fondo y borde (leyendas bajo un campo). Default: "plain". */
  appearance?: "plain" | "boxed";
  /** Nombre accesible de la lista. */
  ariaLabel?: string;
  /** Texto para lectores de pantalla en ítems cumplidos. Default: "Cumplido". */
  metLabel?: string;
  /** Texto para lectores de pantalla en ítems pendientes. Default: "Pendiente". */
  unmetLabel?: string;
  className?: string;
}
