import {
  Download,
  Hammer,
  ShieldCheck,
  Clock,
  CreditCard,
  KeyRound,
  ShieldAlert,
  Trash2,
  XCircle,
} from "lucide-react";
import Button from "../Button/Button";
import MaterialTag from "../MaterialTag/MaterialTag";
import { formatPrice, parseFormatTags } from "../../utils/format.util";
import {
  AVISO_EN_DISPUTA,
  compraFinalizada,
  compraPagada,
  estadoCompraVisual,
} from "../../utils/estado.util";
import type { PurchaseCardProps } from "./PurchaseCard.types";
import "./PurchaseCard.css";

const PurchaseCard = ({
  imageUrl,
  title,
  format,
  material,
  pricePaid,
  tipo,
  estadoCompra,
  deliveryStage,
  downloading = false,
  paying = false,
  cancelando = false,
  eliminando = false,
  onDownload,
  onPagar,
  onSolicitarFabricacion,
  onFabricar,
  onCancelar,
  onEliminar,
  onConfirmarEntrega,
  onGenerarCodigo,
  onAbrirDisputa,
  className = "",
}: PurchaseCardProps) => {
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

  return (
    <article className={`purchase-card ${className}`.trim()}>
      <div className="purchase-card__image-wrapper">
        <img className="purchase-card__image" src={imageUrl} alt={title} />
      </div>

      <div className="purchase-card__content">
        <div className="purchase-card__info">
          <h3 className="purchase-card__title">{title}</h3>

          <div className="purchase-card__formats">
            {parseFormatTags(format).map((tag) => (
              <span key={tag} className="purchase-card__format-chip">
                {tag}
              </span>
            ))}
            {material && <MaterialTag label={material} size="sm" />}
            <MaterialTag
              label={estado.label}
              variant={estado.variant}
              size="sm"
            />
          </div>

          <span className="purchase-card__price">
            {pricePaid === null ? "Precio a acordar" : formatPrice(pricePaid)}
          </span>
        </div>
        <div className="purchase-card__footer">
          {tipo === "descarga" && !finalizada && (
            <Button
              title="Descargar"
              variant="primary"
              icon={<Download size={16} strokeWidth={2} />}
              loading={downloading}
              disabled={!pagada || !onDownload}
              onClick={onDownload}
            />
          )}
          {tipo === "descarga" && pagada && onFabricar && (
            <Button
              title="Fabricar"
              variant="outline"
              icon={<Hammer size={16} strokeWidth={2} />}
              onClick={onFabricar}
            />
          )}
          {pendientePago &&
            onPagar &&
            (tipo === "descarga" || tratoCerrado) && (
              <Button
                title="Pagar"
                variant={tipo === "descarga" ? "outline" : "primary"}
                icon={<CreditCard size={16} strokeWidth={2} />}
                loading={paying}
                onClick={onPagar}
              />
            )}
          {tipo === "fabricacion" &&
            pendientePago &&
            deliveryStage === "none" &&
            onSolicitarFabricacion && (
              <Button
                title="Fabricar"
                variant="outline"
                icon={<Hammer size={16} strokeWidth={2} />}
                onClick={onSolicitarFabricacion}
              />
            )}
          {puedeCancelar && onCancelar && (
            <Button
              title="Cancelar compra"
              variant="danger"
              icon={<XCircle size={16} strokeWidth={2} />}
              loading={cancelando}
              disabled={paying}
              onClick={onCancelar}
            />
          )}
          {puedeEliminar && onEliminar && (
            <Button
              title="Eliminar"
              variant="danger"
              icon={<Trash2 size={16} strokeWidth={2} />}
              loading={eliminando}
              onClick={onEliminar}
            />
          )}
          {deliveryStage === "completado" && (
            <span className="purchase-card__delivery-status purchase-card__delivery-status--confirmed">
              <ShieldCheck size={14} strokeWidth={2} /> Entrega confirmada
            </span>
          )}
          {deliveryStage === "confirmada" && (
            <span className="purchase-card__delivery-status purchase-card__delivery-status--pending">
              <Clock size={14} strokeWidth={2} /> Esperando validación del
              fabricante
            </span>
          )}
          {tratoCerrado && pagada && onConfirmarEntrega && (
            <Button
              title="Confirmar entrega"
              variant="outline"
              onClick={onConfirmarEntrega}
            />
          )}
          {puedeEntregar && onGenerarCodigo && (
            <Button
              title="Código de entrega"
              variant="ghost"
              icon={<KeyRound size={16} strokeWidth={2} />}
              onClick={onGenerarCodigo}
            />
          )}
          {puedeEntregar && onAbrirDisputa && (
            <Button
              title="Abrir disputa"
              variant="danger"
              icon={<ShieldAlert size={16} strokeWidth={2} />}
              onClick={onAbrirDisputa}
            />
          )}
        </div>
        {deliveryStage === "en_disputa" && (
          <output className="purchase-card__dispute-notice">
            <ShieldAlert size={14} strokeWidth={2} aria-hidden="true" />
            <span>
              <strong>En disputa.</strong> {AVISO_EN_DISPUTA}
            </span>
          </output>
        )}
      </div>
    </article>
  );
};

export default PurchaseCard;
