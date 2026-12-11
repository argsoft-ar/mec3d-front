import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import Header from "../../components/Header/Header";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import ButtonGroup from "../../components/ButtonGroup/ButtonGroup";
import Card from "../../components/Card/Card";
import EmptyState from "../../components/EmptyState/EmptyState";
import Grid from "../../components/Grid/Grid";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Stack from "../../components/Stack/Stack";
import Tag from "../../components/Tag/Tag";
import TagList from "../../components/Tag/TagList";
import Text from "../../components/Text/Text";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import CodigoEntregaDialog from "../shared/CodigoEntregaDialog";
import PromptDialog from "../../components/PromptDialog/PromptDialog";
import ToastContainer from "../../components/Toast/ToastContainer";
import PageLoader from "../../components/PageLoader/PageLoader";
import { useToast } from "../../hooks/useToast";
import { useCheckout } from "../../hooks/useCheckout";
import { useCodigoEntrega } from "../../hooks/useCodigoEntrega";
import { useDisputa } from "../../hooks/useDisputa";
import { useCancelarCompra } from "../../hooks/useCancelarCompra";
import { useOcultarCompra } from "../../hooks/useOcultarCompra";
import { compraService, descargarCompra } from "../../services/compra.service";
import { getErrorMessage } from "../../services/http.client";
import { ordenFabricacionService } from "../../services/orden-fabricacion.service";
import { MAX_MOTIVO_DISPUTA } from "../../interfaces";
import type { MisComprasItem } from "../../interfaces";
import { AVISO_EN_DISPUTA } from "../../utils/estado.util";
import { buildPurchaseCardModel } from "./purchaseCard.model";

const BREADCRUMB_ITEMS = [
  { label: "Inicio", path: "/" },
  { label: "Mi Cuenta", path: "/account" },
  { label: "Mis Compras" },
];

function PurchasesPage() {
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();
  const [purchases, setPurchases] = useState<MisComprasItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [confirmingItem, setConfirmingItem] = useState<MisComprasItem | null>(
    null,
  );
  const [submittingConfirm, setSubmittingConfirm] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);
  const { pagar } = useCheckout(addToast);
  const codigoEntrega = useCodigoEntrega(addToast);
  const marcarEnDisputa = useCallback((ordenId: string) => {
    setPurchases((prev) =>
      prev.map((p) =>
        p.ordenFabricacionId === ordenId
          ? { ...p, ordenFabricacionEstado: "en_disputa" }
          : p,
      ),
    );
  }, []);
  const disputa = useDisputa(addToast, marcarEnDisputa);

  const cargarCompras = useCallback(
    () =>
      compraService
        .misCompras()
        .then(setPurchases)
        .catch(() => addToast("No se pudieron cargar tus compras", "error")),
    [addToast],
  );
  const quitarCompra = useCallback((compraId: string) => {
    setPurchases((prev) => prev.filter((p) => p.id !== compraId));
  }, []);
  const cancelacion = useCancelarCompra(addToast, quitarCompra, cargarCompras);
  const ocultacion = useOcultarCompra(addToast, quitarCompra, cargarCompras);

  useEffect(() => {
    cargarCompras().finally(() => setLoading(false));
  }, [cargarCompras]);

  async function handleDownload(item: MisComprasItem) {
    setDownloadingId(item.id);
    try {
      const ext =
        item.diseno.formato?.split(",")[0]?.trim().toLowerCase() || "zip";
      await descargarCompra(item.id, `${item.diseno.titulo}.${ext}`);
    } catch (error) {
      addToast(
        getErrorMessage(error, "Error al descargar el archivo"),
        "error",
      );
    } finally {
      setDownloadingId(null);
    }
  }

  async function handlePagar(item: MisComprasItem) {
    setPayingId(item.id);
    const redirigido = await pagar(item.id);
    // Si se redirige a Mercado Pago, la página se descarga y el botón queda en carga.
    if (!redirigido) setPayingId(null);
  }

  function handleSolicitarFabricacion(item: MisComprasItem) {
    navigate(`/product/${item.idModelo}/fabricantes`, {
      state: { compraId: item.id, material: item.material },
    });
  }

  function handleFabricar(item: MisComprasItem) {
    navigate(`/product/${item.idModelo}/purchase`);
  }

  async function handleConfirmDelivery() {
    if (!confirmingItem?.ordenFabricacionId) return;
    setSubmittingConfirm(true);
    try {
      await ordenFabricacionService.declararEntrega(
        confirmingItem.ordenFabricacionId,
      );
      setPurchases((prev) =>
        prev.map((p) =>
          p.id === confirmingItem.id
            ? { ...p, ordenFabricacionEstado: "confirmada" }
            : p,
        ),
      );
      addToast(
        "Entrega confirmada, esperando validación del fabricante",
        "success",
      );
      setConfirmingItem(null);
    } catch (error) {
      addToast(
        getErrorMessage(error, "No se pudo confirmar la entrega"),
        "error",
      );
    } finally {
      setSubmittingConfirm(false);
    }
  }

  const renderPurchases = () => {
    if (loading) return <PageLoader />;
    if (purchases.length === 0) {
      return <EmptyState size="sm" title="Todavía no tenés compras." />;
    }
    return (
      <Grid columns={2} gap="md">
        {purchases.map((item) => {
          const model = buildPurchaseCardModel(
            item,
            {
              downloading: downloadingId === item.id,
              paying: payingId === item.id,
              cancelando: cancelacion.cancelandoId === item.id,
              eliminando: ocultacion.ocultandoId === item.id,
            },
            {
              onDownload: () => handleDownload(item),
              onPagar: () => handlePagar(item),
              onSolicitarFabricacion: () => handleSolicitarFabricacion(item),
              onFabricar: () => handleFabricar(item),
              onCancelar: () => cancelacion.abrir(item),
              onEliminar: () => ocultacion.abrir(item),
              onConfirmarEntrega: () => setConfirmingItem(item),
              onGenerarCodigo: item.ordenFabricacionId
                ? () => codigoEntrega.abrir(item.ordenFabricacionId as string)
                : undefined,
              onAbrirDisputa: item.ordenFabricacionId
                ? () => disputa.abrir(item.ordenFabricacionId as string)
                : undefined,
            },
          );
          return (
            <Card
              key={item.id}
              as="article"
              variant="outlined"
              media={
                <img
                  src={item.diseno.imagenUrl ?? ""}
                  alt={item.diseno.titulo}
                />
              }
              mediaPosition="start"
              mediaSize="lg"
              fullHeight
              title={item.diseno.titulo}
              meta={
                <TagList
                  items={model.tags}
                  size="sm"
                  ariaLabel="Detalle de la compra"
                />
              }
              footerDivider={false}
              footerAlign="start"
              footer={
                <ButtonGroup items={model.actions}>
                  {model.deliveryStatus && (
                    <Tag
                      label={model.deliveryStatus.label}
                      variant={model.deliveryStatus.variant}
                      size="sm"
                    />
                  )}
                </ButtonGroup>
              }
            >
              <Stack gap="xs">
                <Text size="md" tone="accent" weight="bold">
                  {model.priceLabel}
                </Text>
                {model.enDisputa && (
                  <InlineAlert
                    variant="danger"
                    size="small"
                    live="polite"
                    title="En disputa."
                  >
                    {AVISO_EN_DISPUTA}
                  </InlineAlert>
                )}
              </Stack>
            </Card>
          );
        })}
      </Grid>
    );
  };

  return (
    <Layout>
      <Breadcrumb items={BREADCRUMB_ITEMS} />
      <Header
        title="Mis"
        accentText="Compras"
        subtitle="Descargá tus diseños comprados y confirmá la entrega."
      />

      {renderPurchases()}

      <ConfirmDialog
        open={confirmingItem !== null}
        title="Confirmar entrega"
        message="Confirmá solo si ya recibiste la pieza. Después vas a poder generar el código de 6 dígitos que el fabricante necesita para validar la entrega."
        confirmLabel="Confirmar entrega"
        cancelLabel="Cancelar"
        variant="warning"
        loading={submittingConfirm}
        onConfirm={handleConfirmDelivery}
        onCancel={() => setConfirmingItem(null)}
      />

      <ConfirmDialog
        open={cancelacion.abierto}
        title="Cancelar compra"
        message={
          cancelacion.tipo === "fabricacion"
            ? "¿Querés cancelar esta compra? Se cancelarán también las solicitudes enviadas a los fabricantes."
            : "¿Querés cancelar esta compra? Vas a poder volver a comprar el diseño cuando quieras."
        }
        confirmLabel="Cancelar compra"
        cancelLabel="Volver"
        variant="danger"
        loading={cancelacion.cancelandoId !== null}
        onConfirm={cancelacion.confirmar}
        onCancel={cancelacion.cerrar}
      />

      <ConfirmDialog
        open={ocultacion.abierto}
        title="Eliminar compra"
        message={`"${ocultacion.titulo ?? ""}" se va a ocultar de tu listado de compras. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        cancelLabel="Volver"
        variant="danger"
        loading={ocultacion.ocultandoId !== null}
        onConfirm={ocultacion.confirmar}
        onCancel={ocultacion.cerrar}
      />

      <CodigoEntregaDialog
        paso={codigoEntrega.paso}
        codigo={codigoEntrega.codigo}
        loading={codigoEntrega.loading}
        onGenerar={codigoEntrega.generar}
        onCerrar={codigoEntrega.cerrar}
      />

      <PromptDialog
        open={disputa.abierto}
        title="Abrir disputa"
        message="Los fondos quedan congelados y un administrador revisará el caso. Contanos qué pasó: no se puede deshacer."
        fieldLabel="Motivo de la disputa"
        placeholder="Describí el problema con la pieza o la entrega"
        value={disputa.motivo}
        onChange={disputa.handleMotivoChange}
        maxLength={MAX_MOTIVO_DISPUTA}
        error={disputa.error}
        confirmLabel="Abrir disputa"
        cancelLabel="Volver"
        variant="danger"
        loading={disputa.loading}
        confirmDisabled={disputa.invalido}
        onConfirm={disputa.enviar}
        onCancel={disputa.cerrar}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}

export default PurchasesPage;
