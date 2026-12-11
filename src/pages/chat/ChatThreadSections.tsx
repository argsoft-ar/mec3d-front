import { FileSearch, Trash2, XCircle } from "lucide-react";
import Button from "../../components/Button/Button";
import ButtonGroup from "../../components/ButtonGroup/ButtonGroup";
import Card from "../../components/Card/Card";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Stack from "../../components/Stack/Stack";
import Tag from "../../components/Tag/Tag";
import Text from "../../components/Text/Text";
import { formatPrice } from "../../utils/format.util";
import type { EstadoVisual } from "../../utils/estado.util";
import type { CompraDeOrden } from "../../hooks/useCompraDeOrden";

export const VER_DISENO_LABEL = "VER DISEÑO";

interface CerrarChatAction {
  label: string;
  /** "Eliminar chat" (ya cerrado por la contraparte) usa el ícono de papelera. */
  eliminar: boolean;
  onClick: () => void;
}

interface ThreadHeaderProps {
  productoTitulo?: string | null;
  esFabricante: boolean;
  onVerDiseno?: () => void;
  /** Sin acción, el chat no se puede cerrar (trato vigente o disputa). */
  cerrarChat?: CerrarChatAction;
}

export function ThreadHeader({
  productoTitulo,
  esFabricante,
  onVerDiseno,
  cerrarChat,
}: Readonly<ThreadHeaderProps>) {
  const variant = esFabricante ? "primary" : "outline";
  const CerrarIcon = cerrarChat?.eliminar ? Trash2 : XCircle;
  return (
    <Card
      variant="section"
      size="sm"
      title={productoTitulo ?? undefined}
      actions={
        onVerDiseno || cerrarChat ? (
          <ButtonGroup gap="sm">
            {onVerDiseno && (
              <Button
                title={VER_DISENO_LABEL}
                variant={variant}
                icon={<FileSearch size={16} strokeWidth={2} />}
                onClick={onVerDiseno}
              />
            )}
            {cerrarChat && (
              <Button
                title={cerrarChat.label}
                variant="danger"
                icon={<CerrarIcon size={16} strokeWidth={2} />}
                onClick={cerrarChat.onClick}
              />
            )}
          </ButtonGroup>
        ) : undefined
      }
    />
  );
}

/** Aviso del hilo cuando la otra parte ya cerró el chat. */
export function ClosedChatNotice({ visible }: Readonly<{ visible: boolean }>) {
  if (!visible) return null;
  return (
    <InlineAlert variant="neutral" icon={null} title="Chat cerrado.">
      La otra parte cerró este chat. Podés eliminarlo de tus conversaciones.
    </InlineAlert>
  );
}

interface DealBarProps {
  label: string;
  sinOrden: boolean;
}

export function DealBar({ label, sinOrden }: Readonly<DealBarProps>) {
  return (
    <Stack gap="xs">
      <Text size="md" tone="accent" weight="semibold">
        {label}
      </Text>
      {sinOrden && (
        <Text tone="muted">
          Sin orden de fabricación asociada: no se puede aceptar un presupuesto
          desde este chat.
        </Text>
      )}
    </Stack>
  );
}

interface PaymentPanelProps {
  estadoPago: EstadoVisual | null;
  visible: boolean;
  compra: CompraDeOrden;
  ordenFabricacionId?: string;
  esComprador: boolean;
  pagada: boolean;
  puedeDisputar: boolean;
  paying: boolean;
  onPagar: (compraId: string) => void;
  onCodigoEntrega: (ordenId: string) => void;
  onAbrirDisputa: (ordenId: string) => void;
}

/** Estado del pago y acciones posteriores al trato (pagar, código de entrega, disputa). */
export function PaymentPanel({
  estadoPago,
  visible,
  compra,
  ordenFabricacionId,
  esComprador,
  pagada,
  puedeDisputar,
  paying,
  onPagar,
  onCodigoEntrega,
  onAbrirDisputa,
}: Readonly<PaymentPanelProps>) {
  if (!estadoPago || !visible) return null;
  const compraPendienteId =
    esComprador && compra.estado === "pendiente_pago" ? compra.compraId : null;
  const ordenCodigoEntrega =
    esComprador && pagada ? ordenFabricacionId : undefined;
  const ordenDisputa = puedeDisputar ? ordenFabricacionId : undefined;
  return (
    <ButtonGroup>
      <Tag
        label={`Pago: ${estadoPago.label}`}
        variant={estadoPago.variant}
        size="sm"
      />
      {compraPendienteId && (
        <Button
          title="Pagar"
          variant="primary"
          loading={paying}
          onClick={() => onPagar(compraPendienteId)}
        />
      )}
      {ordenCodigoEntrega && (
        <Button
          title="Código de entrega"
          variant="outline"
          onClick={() => onCodigoEntrega(ordenCodigoEntrega)}
        />
      )}
      {ordenDisputa && (
        <Button
          title="Abrir disputa"
          variant="danger"
          onClick={() => onAbrirDisputa(ordenDisputa)}
        />
      )}
    </ButtonGroup>
  );
}

interface NegotiationSideProps {
  presupuesto: number | null;
  ordenFabricacionId?: string;
}

interface BuyerNegotiationProps extends NegotiationSideProps {
  aceptando: boolean;
  onAceptar: () => void;
}

function BuyerNegotiation({
  presupuesto,
  ordenFabricacionId,
  aceptando,
  onAceptar,
}: Readonly<BuyerNegotiationProps>) {
  let status = "El fabricante todavía no envió un presupuesto.";
  let aceptarLabel = "Aceptar presupuesto";
  if (presupuesto != null) {
    status = `El fabricante te envió un presupuesto de ${formatPrice(presupuesto)}`;
    aceptarLabel = `Aceptar presupuesto ${formatPrice(presupuesto)}`;
  }
  return (
    <Card
      variant="section"
      footerAlign="between"
      footer={
        <>
          <Text tone="muted">{status}</Text>
          <Button
            title={aceptarLabel}
            variant="primary"
            disabled={presupuesto == null || !ordenFabricacionId}
            loading={aceptando}
            onClick={onAceptar}
          />
        </>
      }
    />
  );
}

interface SellerNegotiationProps extends NegotiationSideProps {
  onProponer: () => void;
}

function SellerNegotiation({
  presupuesto,
  ordenFabricacionId,
  onProponer,
}: Readonly<SellerNegotiationProps>) {
  let status = "Todavía no propusiste un precio.";
  let proponerLabel = "Proponer precio";
  if (presupuesto != null) {
    status = `Propusiste ${formatPrice(presupuesto)}. Esperando que el comprador acepte el presupuesto.`;
    proponerLabel = "Cambiar precio";
  }
  return (
    <Card
      variant="section"
      footerAlign="between"
      footer={
        <>
          <Text tone="muted">{status}</Text>
          <Button
            title={proponerLabel}
            variant="primary"
            disabled={!ordenFabricacionId}
            onClick={onProponer}
          />
        </>
      }
    />
  );
}

interface NegotiationPanelProps
  extends BuyerNegotiationProps, SellerNegotiationProps {
  visible: boolean;
  esComprador: boolean;
}

/** Panel de presupuesto: el comprador acepta, el fabricante propone/cambia el precio. */
export function NegotiationPanel({
  visible,
  esComprador,
  presupuesto,
  ordenFabricacionId,
  aceptando,
  onAceptar,
  onProponer,
}: Readonly<NegotiationPanelProps>) {
  if (!visible) return null;
  if (esComprador) {
    return (
      <BuyerNegotiation
        presupuesto={presupuesto}
        ordenFabricacionId={ordenFabricacionId}
        aceptando={aceptando}
        onAceptar={onAceptar}
      />
    );
  }
  return (
    <SellerNegotiation
      presupuesto={presupuesto}
      ordenFabricacionId={ordenFabricacionId}
      onProponer={onProponer}
    />
  );
}
