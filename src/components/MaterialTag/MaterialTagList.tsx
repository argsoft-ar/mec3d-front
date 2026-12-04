import MaterialTag from "./MaterialTag";
import type {
  MaterialTagListItem,
  MaterialTagListProps,
} from "./MaterialTagList.types";
import "./MaterialTagList.css";

function normalize(item: string | MaterialTagListItem): MaterialTagListItem {
  return typeof item === "string" ? { label: item } : item;
}

export default function MaterialTagList({
  items,
  max,
  size = "md",
  ariaLabel = "Materiales",
  className = "",
  variant = "primary",
  direction = "row",
}: Readonly<MaterialTagListProps>) {
  const normalized = items.map(normalize);
  const visible = max === undefined ? normalized : normalized.slice(0, max);
  const hidden = normalized.length - visible.length;
  const directionClass =
    direction === "column" ? " material-tag-list--column" : "";

  return (
    <ul
      className={`material-tag-list${directionClass} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      {visible.map((item) => (
        <li key={item.key ?? item.label}>
          <MaterialTag
            label={item.label}
            size={size}
            variant={item.variant ?? variant}
            title={item.title}
          />
        </li>
      ))}
      {hidden > 0 && (
        <li
          title={normalized
            .slice(visible.length)
            .map((item) => item.label)
            .join(", ")}
        >
          <MaterialTag label={`+${hidden}`} size={size} variant={variant} />
        </li>
      )}
    </ul>
  );
}
