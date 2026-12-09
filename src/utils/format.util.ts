export function formatPrice(price: number): string {
  if (price === 0) return "Gratis";
  return "$ " + price.toLocaleString("es-AR");
}

export function formatDownloads(n: number): string {
  if (n < 1000) return String(n);
  const decimals = n % 1000 === 0 ? 0 : 1;
  return `${(n / 1000).toFixed(decimals)}k`;
}

/** Un diseño puede tener varios formatos separados por coma (ej. "STL,3MF"). */
export function parseFormatTags(format: string | null | undefined): string[] {
  if (!format) return [];
  return format
    .split(",")
    .map((f) => f.trim().toUpperCase())
    .filter(Boolean);
}

/** Centavos enteros de ARS a "$ 1.234,56" sin pasar por flotantes. */
export function formatCentavos(centavos: number): string {
  if (!Number.isSafeInteger(centavos)) return "—";
  const sign = centavos < 0 ? "-" : "";
  const abs = Math.abs(centavos);
  const rest = abs % 100;
  const pesos = (abs - rest) / 100;
  const decimals = String(rest).padStart(2, "0");
  return `${sign}$ ${pesos.toLocaleString("es-AR")},${decimals}`;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

/** Pesos con hasta 2 decimales (p. ej. `precioAcordado`) a "$ 1.234,56". */
export function formatPesos(pesos: number | null | undefined): string {
  if (typeof pesos !== "number" || !Number.isFinite(pesos)) return "—";
  return formatCentavos(Math.round(pesos * 100));
}

/** Prefijo corto de un UUID para tablas (el id completo va en el tooltip/detalle). */
export function shortId(id: string | null | undefined): string {
  return id ? id.slice(0, 8) : "—";
}

export function formatBoolean(value: boolean): string {
  return value ? "Sí" : "No";
}
