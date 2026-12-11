import {
  Download,
  PackageCheck,
  MessageSquare,
  Ban,
  FileSearch,
} from "lucide-react";
import type { ButtonGroupItem } from "../../components/ButtonGroup/ButtonGroup.types";
import type { InlineAlertVariant } from "../../components/InlineAlert/InlineAlert.types";
import type { KeyValueItem } from "../../components/KeyValueList/KeyValueList.types";
import Tag from "../../components/Tag/Tag";
import type { OrdenFabricacionListItem } from "../../interfaces";
import type { TagVariant } from "../../types";
import { formatPrice } from "../../utils/format.util";
import {
  AVISO_EN_DISPUTA,
  compraPagada,
  estadoCompraVisual,
  estadoOrdenVisual,
} from "../../utils/estado.util";

const ICON = { size: 16, strokeWidth: 2 } as const;

export interface SolicitudCardHandlers {
  onDescargar: () => void;
  onConfirmarEntrega: () => void;
  onAbrirChat: () => void;
  onVerDiseno: () => void;
  onCancelar: () => void;
}

export interface SolicitudCardNote {
  key: string;
  variant: InlineAlertVariant;
  text: string;
}

/** Datos listos para pintar una orden con primitivos genéricos. */
export interface SolicitudCardModel {
  estado: { label: string; variant: TagVariant };
  notes: SolicitudCardNote[];
  rows: KeyValueItem[];
  actions: ButtonGroupItem[];
}

/** Avisos de la orden: disputa abierta, reembolso al cancelar y pago pendiente. */
function buildSolicitudNotes(
  orden: OrdenFabricacionListItem,
  puedeCancelar: boolean,
  pagada: boolean,
  esperandoPago: boolean,
): SolicitudCardNote[] {
  const notes: SolicitudCardNote[] = [];
  if (orden.estado === "en_disputa")
    notes.push({
      key: "disputa",
      variant: "danger",
      text: `El comprador abrió una disputa. ${AVISO_EN_DISPUTA}`,
    });
  if (puedeCancelar && pagada)
    notes.push({
      key: "reembolso",
      variant: "warning",
      text: "El comprador ya pagó: si cancelás, se le reembolsa el pago.",
    });
  if (esperandoPago)
    notes.push({
      key: "esperando-pago",
      variant: "warning",
      text: "Esperando el pago del comprador. Vas a poder descargar el diseño y confirmar la entrega cuando se acredite.",
    });
  return notes;
}

/**
 * Reglas de negocio de una solicitud de fabricación (vista del fabricante): avisos,
 * datos y acciones habilitadas según estado de la orden y pago del comprador.
 */
export function buildSolicitudCardModel(
  orden: OrdenFabricacionListItem,
  downloading: boolean,
  handlers: SolicitudCardHandlers,
): SolicitudCardModel {
  // La negociación (proponer precio / aceptar presupuesto) vive en el chat; acá solo
  // se habilitan las acciones de entrega una vez que ya hay un precio acordado.
  const hasPrecioAcordado = orden.precioAcordado !== null;
  // El fabricante recién puede cargar el código una vez que el comprador declaró
  // la entrega ("confirmada"); antes de eso no hay nada que validar todavía.
  const puedeConfirmarEntrega = orden.estado === "confirmada";
  // Con el trato cerrado, la descarga se habilita recién cuando el comprador pagó.
  const pagada = compraPagada(orden.compraEstado);
  const esperandoPago = orden.estado === "trato_cerrado" && !pagada;
  const estadoCompra = orden.compraEstado
    ? estadoCompraVisual(orden.compraEstado)
    : null;
  const puedeCancelar =
    orden.estado === "solicitado" ||
    orden.estado === "en_negociacion" ||
    orden.estado === "trato_cerrado";

  const notes = buildSolicitudNotes(orden, puedeCancelar, pagada, esperandoPago);

  const rows: KeyValueItem[] = [];
  if (orden.estado === "trato_cerrado" && estadoCompra)
    rows.push({
      label: "Pago",
      value: (
        <Tag
          label={estadoCompra.label}
          variant={estadoCompra.variant}
          size="sm"
        />
      ),
    });
  if (orden.material)
    rows.push({
      label: "Material",
      value: <Tag label={orden.material} size="sm" />,
    });
  rows.push({
    label: "Precio acordado",
    value: hasPrecioAcordado
      ? formatPrice(orden.precioAcordado as number)
      : "Sin acordar",
    emphasis: "accent",
  });

  const actions: ButtonGroupItem[] = [];
  if (hasPrecioAcordado) {
    actions.push({
      key: "descargar",
      title: "Descargar diseño",
      variant: "outline",
      icon: <Download {...ICON} />,
      loading: downloading,
      disabled: !pagada,
      onClick: handlers.onDescargar,
    });
    if (puedeConfirmarEntrega && pagada)
      actions.push({
        key: "confirmar",
        title: "Confirmar entrega",
        variant: "primary",
        icon: <PackageCheck {...ICON} />,
        onClick: handlers.onConfirmarEntrega,
      });
  }
  actions.push(
    {
      key: "ver-diseno",
      title: "Ver diseño",
      variant: "outline",
      icon: <FileSearch {...ICON} />,
      onClick: handlers.onVerDiseno,
    },
    {
      key: "chat",
      title: "Abrir chat",
      variant: hasPrecioAcordado ? "ghost" : "primary",
      icon: <MessageSquare {...ICON} />,
      disabled: !orden.conversacionId,
      onClick: handlers.onAbrirChat,
    },
  );
  if (puedeCancelar)
    actions.push({
      key: "cancelar",
      title: "Cancelar",
      variant: "danger",
      icon: <Ban {...ICON} />,
      onClick: handlers.onCancelar,
    });

  return {
    estado: estadoOrdenVisual(orden.estado),
    notes,
    rows,
    actions,
  };
}
