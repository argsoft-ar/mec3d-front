import Avatar from "../../components/Avatar/Avatar";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import StatGroup from "../../components/StatGroup/StatGroup";
import type { ProductDesigner } from "../../interfaces";
import {
  buildDesignerStats,
  type DesignerTotals,
} from "../../utils/designer.util";

interface DesignerSummaryCardProps {
  readonly designer: ProductDesigner;
  readonly totals: DesignerTotals;
  /** Muestra "Ver perfil" (navegación al perfil público). */
  readonly onViewProfile?: () => void;
  /** Nivel del nombre: 1 en el perfil (título de la página), 3 dentro de secciones. */
  readonly headingLevel?: 1 | 3;
}

/** Mapeo de dominio Diseñador → `Card` (avatar + nombre + tagline + stats en línea). */
function DesignerSummaryCard({
  designer,
  totals,
  onViewProfile,
  headingLevel = 3,
}: DesignerSummaryCardProps) {
  return (
    <Card
      variant="default"
      size="lg"
      disableHover
      headingLevel={headingLevel}
      icon={<Avatar initials={designer.initials} />}
      title={designer.name}
      subtitle={designer.tagline}
      actions={
        onViewProfile ? (
          <Button
            title="Ver perfil"
            variant="ghost"
            size="sm"
            onClick={onViewProfile}
          />
        ) : undefined
      }
    >
      <StatGroup layout="inline" items={buildDesignerStats(totals)} />
    </Card>
  );
}

export default DesignerSummaryCard;
