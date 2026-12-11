import Card from "../Card/Card";
import Stat from "./Stat";
import type { StatGroupProps } from "./StatGroup.types";
import "./StatGroup.css";

/** Conjunto de `Stat`: en cards (paneles) o en línea (resúmenes de perfil). */
function StatGroup({
  items,
  layout = "cards",
  className = "",
}: Readonly<StatGroupProps>) {
  if (layout === "inline") {
    return (
      <div className={`stat-group stat-group--inline ${className}`.trim()}>
        {items.map((item) => (
          <Stat
            key={item.key}
            value={item.value}
            label={item.label}
            caption={item.caption}
            badge={item.badge}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={`stat-group stat-group--cards ${className}`.trim()}>
      {items.map((item) => (
        <Card
          key={item.key}
          icon={item.icon}
          title={item.label}
          variant="default"
          disableHover
        >
          <Stat value={item.value} badge={item.badge} caption={item.caption} />
        </Card>
      ))}
    </div>
  );
}

export default StatGroup;
