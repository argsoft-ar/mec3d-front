import { matchPath } from "react-router-dom";
import type { BreadcrumbItem } from "../../components/Breadcrumb/Breadcrumb";
import type { NavTabItem } from "../../components/NavTabs/NavTabs.types";
import type { ResumenAdmin } from "../../interfaces";
import { shortId } from "../../utils/format.util";

export const ADMIN_BASE_PATH = "/admin";

export const ADMIN_PATHS = {
  resumen: ADMIN_BASE_PATH,
  compras: `${ADMIN_BASE_PATH}/compras`,
  compraDetalle: `${ADMIN_BASE_PATH}/compras/:id`,
  transferencias: `${ADMIN_BASE_PATH}/transferencias`,
  disputas: `${ADMIN_BASE_PATH}/disputas`,
  revisiones: `${ADMIN_BASE_PATH}/revisiones`,
  administradores: `${ADMIN_BASE_PATH}/administradores`,
} as const;

/** Ruta del detalle de una compra (el id se codifica: nunca altera la ruta). */
export function compraDetallePath(compraId: string): string {
  return `${ADMIN_PATHS.compras}/${encodeURIComponent(compraId)}`;
}

interface SeccionAdmin {
  path: string;
  label: string;
  title: string;
  accentText?: string;
  subtitle: string;
}

const SECCIONES: readonly SeccionAdmin[] = [
  {
    path: ADMIN_PATHS.resumen,
    label: "Resumen",
    title: "Panel de",
    accentText: "administración",
    subtitle: "Estado general de cobros, fondos retenidos, transferencias y casos abiertos.",
  },
  {
    path: ADMIN_PATHS.compras,
    label: "Compras",
    title: "Compras",
    subtitle: "Buscá compras por email, diseñador o diseño y revisá su detalle.",
  },
  {
    path: ADMIN_PATHS.transferencias,
    label: "Transferencias",
    title: "Transferencias",
    subtitle: "Registrá transferencias por lote a vendedores y consultá el historial.",
  },
  {
    path: ADMIN_PATHS.disputas,
    label: "Disputas y payouts",
    title: "Disputas y",
    accentText: "payouts",
    subtitle: "Registrá payouts individuales, resolvé disputas y reintentá reembolsos pendientes.",
  },
  {
    path: ADMIN_PATHS.revisiones,
    label: "Revisiones",
    title: "Revisiones",
    subtitle: "Pagos y órdenes marcados para revisión manual.",
  },
  {
    path: ADMIN_PATHS.administradores,
    label: "Administradores",
    title: "Administradores",
    subtitle: "Altas y bajas de cuentas con acceso al panel.",
  },
];

export interface SeccionResuelta {
  title: string;
  accentText?: string;
  subtitle: string;
  breadcrumb: BreadcrumbItem[];
}

const BREADCRUMB_BASE: BreadcrumbItem[] = [
  { label: "Inicio", path: "/" },
  { label: "Admin", path: ADMIN_BASE_PATH },
];

/** Encabezado y breadcrumb de la subsección según la URL actual. */
export function resolverSeccion(pathname: string): SeccionResuelta {
  const detalle = matchPath(ADMIN_PATHS.compraDetalle, pathname);
  if (detalle?.params.id) {
    return {
      title: "Compra",
      accentText: shortId(detalle.params.id),
      subtitle: "Pagos, movimientos del ledger, órdenes y transferencias de la compra.",
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: "Compras", path: ADMIN_PATHS.compras },
        { label: `Compra ${shortId(detalle.params.id)}` },
      ],
    };
  }

  const seccion =
    SECCIONES.find((s) => s.path !== ADMIN_BASE_PATH && matchPath(`${s.path}/*`, pathname)) ??
    SECCIONES[0];

  const breadcrumb =
    seccion.path === ADMIN_BASE_PATH
      ? [BREADCRUMB_BASE[0], { label: "Admin" }]
      : [...BREADCRUMB_BASE, { label: seccion.label }];

  return {
    title: seccion.title,
    accentText: seccion.accentText,
    subtitle: seccion.subtitle,
    breadcrumb,
  };
}

/** Pestañas del panel con contadores del resumen (si ya cargó). */
export function buildAdminTabs(resumen: ResumenAdmin | null): NavTabItem[] {
  const enRevision = resumen
    ? resumen.pagosEnRevision + resumen.ordenesEnRevision
    : undefined;

  return SECCIONES.map((s): NavTabItem => {
    const tab: NavTabItem = {
      label: s.label,
      path: s.path,
      end: s.path === ADMIN_BASE_PATH,
    };
    if (s.path === ADMIN_PATHS.disputas && resumen) {
      tab.badgeCount = resumen.disputasAbiertas;
      tab.badgeLabel = `${resumen.disputasAbiertas} disputas abiertas`;
    }
    if (s.path === ADMIN_PATHS.revisiones && enRevision !== undefined) {
      tab.badgeCount = enRevision;
      tab.badgeLabel = `${enRevision} revisiones pendientes`;
    }
    return tab;
  });
}
