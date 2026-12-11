import type { StatItem } from "../components/StatGroup/StatGroup.types";
import { formatDownloads } from "./format.util";

/** Totales públicos de un diseñador (resumen agregado o fallback del producto). */
export interface DesignerTotals {
  designs: number;
  downloads: number;
  avgRating: number;
}

const ROLE_LABELS: Record<string, string> = {
  disenador: "Diseñador",
  fabricante: "Fabricante",
  comprador: "Comprador",
  admin: "Admin",
};

/** Etiqueta visible de un rol de usuario (capitaliza roles desconocidos). */
export function getRoleLabel(role: string): string {
  return ROLE_LABELS[role] ?? role.charAt(0).toUpperCase() + role.slice(1);
}

/** Mapea los totales del diseñador a stats en línea (`StatGroup layout="inline"`). */
export function buildDesignerStats(totals: DesignerTotals): StatItem[] {
  return [
    {
      key: "designs",
      label: "Diseños publicados",
      value: String(totals.designs),
    },
    {
      key: "downloads",
      label: "Descargas totales",
      value: formatDownloads(totals.downloads),
    },
    {
      key: "rating",
      label: "Reputación media",
      value: totals.avgRating.toFixed(1),
    },
  ];
}

/** Nombre visible derivado del email (parte local capitalizada). */
export function displayNameFromEmail(email: string): string {
  const local = email.split("@")[0];
  return local.charAt(0).toUpperCase() + local.slice(1);
}
