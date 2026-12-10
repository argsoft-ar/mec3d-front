import {
  Download,
  Hammer,
  CreditCard,
  KeyRound,
  ShieldAlert,
  Trash2,
  XCircle,
} from "lucide-react";
import type { ButtonGroupItem } from "../../components/ButtonGroup/ButtonGroup.types";
import type { TagListItem } from "../../components/Tag/TagList.types";
import type { MisComprasItem } from "../../interfaces";
import type { TagVariant } from "../../types";
import { formatPrice, parseFormatTags } from "../../utils/format.util";
import {
  compraFinalizada,
  compraPagada,
  estadoCompraVisual,
} from "../../utils/estado.util";

const ICON = { size: 16, strokeWidth: 2 } as const;

/** Etapa de la entrega de la orden de fabricación ganadora (si la hay). */
export type PurchaseDeliveryStage =
  "none" | "trato_cerrado" | "confirmada" | "en_disputa" | "completado";

export function deliveryStageFor(item: MisComprasItem): PurchaseDeliveryStage {
  if (item.ordenFabricacionEstado === "completado") return "completado";
  if (item.ordenFabricacionEstado === "en_disputa") return "en_disputa";
  if (item.ordenFabricacionEstado === "confirmada") return "confirmada";
  if (item.ordenFabricacionEstado === "trato_cerrado") return "trato_cerrado";
  return "none";
}

/** Estado en curso de cada acción de la card. */
export interface PurchaseCardBusy {
  downloading: boolean;
  paying: boolean;
  cancelando: boolean;
  eliminando: boolean;
}

/** Handlers de la card; los opcionales ocultan su botón si no se pasan. */
export interface PurchaseCardHandlers {
  onDownload: () => void;
  onPagar: () => void;
  onSolicitarFabricacion: () => void;
  onFabricar: () => void;
  onCancelar: () => void;
  onEliminar: () => void;
  onConfirmarEntrega: () => void;
  onGenerarCodigo?: () => void;
  onAbrirDisputa?: () => void;
}

/** Datos listos para pintar una compra con primitivos genéricos (Card, TagList, ButtonGroup). */
export interface PurchaseCardModel {
  tags: TagListItem[];
  priceLabel: string;
  actions: ButtonGroupItem[];
  /** Estado de entrega a mostrar junto a las acciones. */
  deliveryStatus: { label: string; variant: TagVariant } | null;
  enDisputa: boolean;
}

/**
 * Reglas de negocio de "Mis compras": qué etiquetas y qué acciones corresponden
 * según tipo de compra, estado de pago y etapa de la entrega.
 */
export function buildPurchaseCardModel(
  item: MisComprasItem,
  busy: PurchaseCardBusy,
  handlers: PurchaseCardHandlers,
): PurchaseCardModel {
  const { tipo, estado: estadoCompra } = item;
  const deliveryStage = deliveryStageFor(item);
  const estado = estadoCompraVisual(estadoCompra);
  const pagada = compraPagada(estadoCompra);
  const pendientePago = estadoCompra === "pendiente_pago";
  const tratoCerrado = deliveryStage === "trato_cerrado";
  const puedeEntregar =
    pagada && (tratoCerrado || deliveryStage === "confirmada");
  const puedeCancelar =
    pendientePago &&
    deliveryStage !== "confirmada" &&
    deliveryStage !== "completado" &&
    deliveryStage !== "en_disputa";
  // Reembolsada/cancelada: sin acciones posibles; solo se puede ocultar si no hay fabricación en curso.
  const finalizada = compraFinalizada(estadoCompra);
  const fabricacionActiva =
    tratoCerrado ||
    deliveryStage === "confirmada" ||
    deliveryStage === "en_disputa";
  const puedeEliminar = finalizada && !fabricacionActiva;

  const tags: TagListItem[] = [
    ...parseFormatTags(item.diseno.formato ?? "").map((tag) => ({
      label: tag,
      key: `formato-${tag}`,
      appearance: "outline" as const,
    })),
    ...(item.material ? [{ label: item.material, key: "material" }] : []),
    { label: estado.label, variant: estado.variant, key: "estado" },
  ];

  const actions: ButtonGroupItem[] = [];
  if (tipo === "descarga" && !finalizada)
    actions.push({
      key: "download",
      title: "Descargar",
      variant: "primary",
      icon: <Download {...ICON} />,
      loading: busy.downloading,
      disabled: !pagada,
      onClick: handlers.onDownload,
    });
  if (tipo === "descarga" && pagada)
    actions.push({
      key: "fabricar",
      title: "Fabricar",
      variant: "outline",
      icon: <Hammer {...ICON} />,
      onClick: handlers.onFabricar,
    });
  if (pendientePago && (tipo === "descarga" || tratoCerrado))
    actions.push({
      key: "pagar",
      title: "Pagar",
      variant: tipo === "descarga" ? "outline" : "primary",
      icon: <CreditCard {...ICON} />,
      loading: busy.paying,
      onClick: handlers.onPagar,
    });
  if (tipo === "fabricacion" && pendientePago && deliveryStage === "none")
    actions.push({
      key: "solicitar-fabricacion",
      title: "Fabricar",
      variant: "outline",
      icon: <Hammer {...ICON} />,
      onClick: handlers.onSolicitarFabricacion,
    });
  if (puedeCancelar)
    actions.push({
      key: "cancelar",
      title: "Cancelar compra",
      variant: "danger",
      icon: <XCircle {...ICON} />,
      loading: busy.cancelando,
      disabled: busy.paying,
      onClick: handlers.onCancelar,
    });
  if (puedeEliminar)
    actions.push({
      key: "eliminar",
      title: "Eliminar",
      variant: "danger",
      icon: <Trash2 {...ICON} />,
      loading: busy.eliminando,
      onClick: handlers.onEliminar,
    });
  if (tratoCerrado && pagada)
    actions.push({
      key: "confirmar-entrega",
      title: "Confirmar entrega",
      variant: "outline",
      onClick: handlers.onConfirmarEntrega,
    });
  if (puedeEntregar && handlers.onGenerarCodigo)
    actions.push({
      key: "codigo",
      title: "Código de entrega",
      variant: "ghost",
      icon: <KeyRound {...ICON} />,
      onClick: handlers.onGenerarCodigo,
    });
  if (puedeEntregar && handlers.onAbrirDisputa)
    actions.push({
      key: "disputa",
      title: "Abrir disputa",
      variant: "danger",
      icon: <ShieldAlert {...ICON} />,
      onClick: handlers.onAbrirDisputa,
    });

  let deliveryStatus: PurchaseCardModel["deliveryStatus"] = null;
  if (deliveryStage === "completado")
    deliveryStatus = { label: "Entrega confirmada", variant: "success" };
  else if (deliveryStage === "confirmada")
    deliveryStatus = {
      label: "Esperando validación del fabricante",
      variant: "warning",
    };

  return {
    tags,
    priceLabel:
      item.precioPagado === null
        ? "Precio a acordar"
        : formatPrice(item.precioPagado),
    actions,
    deliveryStatus,
    enDisputa: deliveryStage === "en_disputa",
  };
}
