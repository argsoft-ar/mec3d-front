import type React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Ban,
  CheckCircle,
  Clock,
  Loader,
  RotateCcw,
  XCircle,
} from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Header from "../../components/Header/Header";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import Tag from "../../components/Tag/Tag";
import ToastContainer from "../../components/Toast/ToastContainer";
import PageLoader from "../../components/PageLoader/PageLoader";
import { usePagoEstado } from "../../hooks/usePagoEstado";
import { useCheckout } from "../../hooks/useCheckout";
import { useToast } from "../../hooks/useToast";
import { estadoCompraVisual, estadoPagoVisual } from "../../utils/estado.util";
import { formatCentavos } from "../../utils/format.util";
import {
  HINT_RETORNO,
  TEXTO_VISTA_PAGO,
  parseCompraId,
  resolverVistaPago,
} from "../../utils/pago.util";
import type { PagoResultadoProps, VistaPago } from "../../interfaces";
import type { TagVariant } from "../../types";
import ButtonGroup from "../../components/ButtonGroup/ButtonGroup";
import KeyValueList from "../../components/KeyValueList/KeyValueList";
import type { KeyValueItem } from "../../components/KeyValueList/KeyValueList.types";
import Stack from "../../components/Stack/Stack";
import Text from "../../components/Text/Text";

const MIS_COMPRAS_PATH = "/account/purchases";
const MIS_SOLICITUDES_PATH = "/fabricacion/mis-solicitudes";

const BREADCRUMB_ITEMS = [
  { label: "Inicio", path: "/" },
  { label: "Mis Compras", path: MIS_COMPRAS_PATH },
  { label: "Resultado del pago" },
];

const VISTA_VISUAL: Record<
  VistaPago,
  { icon: React.ReactNode; variant: TagVariant }
> = {
  verificando: {
    icon: <Loader size={20} strokeWidth={1.5} />,
    variant: "info",
  },
  acreditado: {
    icon: <CheckCircle size={20} strokeWidth={1.5} />,
    variant: "success",
  },
  pendiente: {
    icon: <Clock size={20} strokeWidth={1.5} />,
    variant: "warning",
  },
  rechazado: {
    icon: <XCircle size={20} strokeWidth={1.5} />,
    variant: "danger",
  },
  reembolsado: {
    icon: <RotateCcw size={20} strokeWidth={1.5} />,
    variant: "info",
  },
  cancelado: { icon: <Ban size={20} strokeWidth={1.5} />, variant: "danger" },
  error: { icon: <XCircle size={20} strokeWidth={1.5} />, variant: "danger" },
};

function PagoResultado({ variant }: Readonly<PagoResultadoProps>) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const compraId = parseCompraId(searchParams.get("compraId"));
  const { toasts, addToast, removeToast } = useToast();
  const { data, fase, errorMessage, reintentar } = usePagoEstado(compraId);
  const { paying, pagar } = useCheckout(addToast);

  const vista: VistaPago = compraId ? resolverVistaPago(data, fase) : "error";
  const texto = TEXTO_VISTA_PAGO[vista];
  const visual = VISTA_VISUAL[vista];

  const mostrarSolicitudes = data === null || data.tipo === "fabricacion";
  const puedeVerificarDeNuevo =
    compraId !== null && (vista === "pendiente" || vista === "error");
  const puedeReintentarPago = compraId !== null && vista === "rechazado";

  const cardTone =
    visual.variant === "primary" || visual.variant === "neutral"
      ? undefined
      : visual.variant;

  function renderBody() {
    if (!compraId) {
      return (
        <Text as="p" size="md" tone="primary">
          El enlace no incluye una compra válida. Revisá el estado de tus pagos
          desde Mis compras.
        </Text>
      );
    }
    const details: KeyValueItem[] = [];
    if (data) {
      const compra = estadoCompraVisual(data.estadoCompra);
      details.push({
        label: "Compra",
        value: <Tag label={compra.label} variant={compra.variant} size="sm" />,
      });
      if (data.pago) {
        const pago = estadoPagoVisual(data.pago.estado);
        details.push({
          label: "Último intento",
          value: <Tag label={pago.label} variant={pago.variant} size="sm" />,
        });
      }
      if (data.montoCentavos !== null && data.moneda === "ARS")
        details.push({
          label: "Monto",
          value: formatCentavos(data.montoCentavos),
          emphasis: "strong",
        });
    }
    return (
      <Stack gap="sm">
        {vista === "verificando" && <PageLoader label="Verificando pago..." />}
        <Text as="p" size="md" tone="primary">
          {texto.message}
        </Text>
        {vista === "error" && errorMessage && (
          <Text as="p" tone="muted">
            {errorMessage}
          </Text>
        )}
        {vista === "verificando" && (
          <Text as="p" tone="muted">
            {HINT_RETORNO[variant]}
          </Text>
        )}
        {details.length > 0 && <KeyValueList items={details} />}
      </Stack>
    );
  }

  return (
    <Layout>
      <Breadcrumb items={BREADCRUMB_ITEMS} />
      <Header
        title="Resultado"
        accentText="del pago"
        subtitle="Confirmamos el estado directamente con nuestro sistema."
      />

      <Card
        icon={visual.icon}
        title={compraId ? texto.title : "Enlace inválido"}
        variant="bordered"
        tone={cardTone}
        width="narrow"
        disableHover
        footerAlign="start"
        footer={
          <ButtonGroup>
            {puedeReintentarPago && compraId && (
              <Button
                title="Reintentar pago"
                variant="primary"
                loading={paying}
                onClick={() => void pagar(compraId)}
              />
            )}
            {puedeVerificarDeNuevo && (
              <Button
                title="Verificar de nuevo"
                variant="secondary"
                onClick={reintentar}
              />
            )}
            <Button
              title="Mis compras"
              variant="outline"
              onClick={() => navigate(MIS_COMPRAS_PATH)}
            />
            {mostrarSolicitudes && (
              <Button
                title="Mis solicitudes de fabricación"
                variant="outline"
                onClick={() => navigate(MIS_SOLICITUDES_PATH)}
              />
            )}
          </ButtonGroup>
        }
      >
        {renderBody()}
      </Card>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}
export default PagoResultado;
