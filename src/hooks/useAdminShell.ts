import { useOutletContext } from "react-router-dom";
import type { AdminShellContext } from "../interfaces";

/** Datos compartidos por el layout del panel admin (resumen/KPIs y su recarga). */
export function useAdminShell(): AdminShellContext {
  return useOutletContext<AdminShellContext>();
}
