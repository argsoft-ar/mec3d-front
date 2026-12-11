import Tag from "./Tag";
import type { TagListItem, TagListProps } from "./TagList.types";
import "./TagList.css";

function normalize(item: string | TagListItem): TagListItem {
  return typeof item === "string" ? { label: item } : item;
}

/** Lista accesible (`<ul>`) de `Tag`, con tope opcional "+N" y quitado por item. */
function TagList({
  items,
  max,
  size = "md",
  ariaLabel,
  className = "",
  variant = "primary",
  appearance = "soft",
  shape = "rounded",
  direction = "row",
  disabled,
  getRemoveLabel,
}: Readonly<TagListProps>) {
  const normalized = items.map(normalize);
  const visible = max === undefined ? normalized : normalized.slice(0, max);
  const hidden = normalized.length - visible.length;
  const directionClass = direction === "column" ? " tag-list--column" : "";

  return (
    <ul
      className={`tag-list${directionClass} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      {visible.map((item) => (
        <li key={item.key ?? item.label}>
          <Tag
            label={item.label}
            size={size}
            variant={item.variant ?? variant}
            appearance={item.appearance ?? appearance}
            shape={shape}
            title={item.title}
            onRemove={item.onRemove}
            disabled={disabled}
            removeLabel={getRemoveLabel?.(item.label)}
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
          <Tag
            label={`+${hidden}`}
            size={size}
            variant={variant}
            appearance={appearance}
            shape={shape}
          />
        </li>
      )}
    </ul>
  );
}

export default TagList;
