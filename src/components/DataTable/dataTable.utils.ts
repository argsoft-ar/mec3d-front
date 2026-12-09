import type React from "react";

/** Elementos interactivos dentro de una fila que no deben disparar `onRowClick`. */
const ROW_CLICK_IGNORE_SELECTOR = [
  "button",
  "a[href]",
  "input",
  "select",
  "textarea",
  "label",
  "[role='button']",
  "[role='checkbox']",
  "[role='combobox']",
  "[role='menuitem']",
  "[data-row-click-ignore]",
].join(",");

export function getCellValue<T>(row: T, key: string): unknown {
  return (row as Record<string, unknown>)[key];
}

export function toSafeString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  if (typeof value === "string") return value;
  if (
    typeof value === "number" ||
    typeof value === "boolean" ||
    typeof value === "bigint"
  ) {
    return value.toString();
  }
  return "";
}

/**
 * true si el evento se originó en un control interactivo anidado en la fila
 * (botón de acción, checkbox, link...), en cuyo caso la fila no debe activarse.
 */
export function isFromNestedInteractive(
  event: React.SyntheticEvent<HTMLElement>,
): boolean {
  const target = event.target;
  if (!(target instanceof Element)) return false;
  const interactive = target.closest(ROW_CLICK_IGNORE_SELECTOR);
  return (
    interactive !== null &&
    interactive !== event.currentTarget &&
    event.currentTarget.contains(interactive)
  );
}
