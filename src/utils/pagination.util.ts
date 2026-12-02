import type { Identifiable } from "../interfaces";

/** Concatena listas conservando la primera aparición de cada id. */
export function mergeUniqueById<T extends Identifiable>(
  current: readonly T[],
  incoming: readonly T[],
): T[] {
  const seen = new Set<T["id"]>();
  const result: T[] = [];
  for (const item of [...current, ...incoming]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }
  return result;
}