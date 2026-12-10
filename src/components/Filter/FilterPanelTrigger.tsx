import { SlidersHorizontal } from "lucide-react";
import Button from "../Button/Button";
import "./FilterPanel.css";

interface FilterPanelTriggerProps {
  /** Abre el drawer de `FilterPanel layout="panel"`. */
  readonly onOpen: () => void;
  /** Texto visible (nombre accesible). Default: "Filtros". */
  readonly label?: string;
}

/**
 * Botón que abre el drawer de `FilterPanel` (`layout="panel"`). Solo visible en
 * mobile (≤768px), donde el panel se vuelve drawer; en desktop no ocupa lugar.
 * En una fila de herramientas empuja el resto del contenido al final.
 */
function FilterPanelTrigger({
  onOpen,
  label = "Filtros",
}: FilterPanelTriggerProps) {
  return (
    <span className="filter-panel__trigger">
      <Button
        title={label}
        variant="outline"
        size="sm"
        icon={<SlidersHorizontal size={16} strokeWidth={1.5} />}
        onClick={onOpen}
      />
    </span>
  );
}

export default FilterPanelTrigger;
