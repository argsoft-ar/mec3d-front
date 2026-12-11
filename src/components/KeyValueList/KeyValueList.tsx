import type { ReactNode } from "react";
import type { KeyValueListProps } from "./KeyValueList.types";
import "./KeyValueList.css";

function isEmpty(value: ReactNode): boolean {
  return (
    value === null ||
    value === undefined ||
    value === false ||
    (typeof value === "string" && value.trim() === "")
  );
}

/** Lista de definiciones (`<dl>`) etiqueta/valor, sin chrome de card. */
function KeyValueList({
  items,
  layout = "inline",
  emphasis = "default",
  size = "sm",
  emptyValue = "—",
  className = "",
}: Readonly<KeyValueListProps>) {
  return (
    <dl
      className={`key-value-list key-value-list--${layout} key-value-list--${size} ${className}`.trim()}
    >
      {items.map((item) => (
        <div key={item.key ?? item.label} className="key-value-list__row">
          <dt className="key-value-list__label">{item.label}</dt>
          <dd
            className={`key-value-list__value key-value-list__value--${item.emphasis ?? emphasis}`}
          >
            {isEmpty(item.value) ? emptyValue : item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default KeyValueList;
