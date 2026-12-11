import { useState, useEffect, type ReactNode } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Eye,
  Box,
  Ruler,
  Gauge,
  Clock,
  Wrench,
  SlidersHorizontal,
  Cpu,
  Weight,
  Download,
  type LucideIcon,
} from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import ButtonGroup from "../../components/ButtonGroup/ButtonGroup";
import type { ButtonGroupItem } from "../../components/ButtonGroup/ButtonGroup.types";
import EmptyState from "../../components/EmptyState/EmptyState";
import Grid from "../../components/Grid/Grid";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import MediaFrame from "../../components/MediaFrame/MediaFrame";
import Rating from "../../components/Rating/Rating";
import Stack from "../../components/Stack/Stack";
import Tag from "../../components/Tag/Tag";
import TagList from "../../components/Tag/TagList";
import Text from "../../components/Text/Text";
import ToastContainer from "../../components/Toast/ToastContainer";
import SpecGrid from "../../components/SpecGrid/SpecGrid";
import type { SpecGridItem } from "../../components/SpecGrid/SpecGrid.types";
import { useToast } from "../../hooks/useToast";
import { useCompraDescarga } from "../../hooks/useCompraDescarga";
import { useEstadoCompraDiseno } from "../../hooks/useEstadoCompraDiseno";
import { useRequireAuth } from "../../hooks/useRequireAuth";
import { productService } from "../../services/product.service";
import { getErrorMessage, isNotFoundError } from "../../services/http.client";
import {
  buildDescargaFileName,
  esPlanoTecnico,
  formatPesoGramos,
  formatPrintHours,
} from "../../utils/product.util";
import type {
  DesignerResumen,
  Product,
} from "../../interfaces/product.interface";
import { formatDownloads, formatPrice } from "../../utils/format.util";
import { rutaPerfilDisenador } from "../../utils/redirect.util";
import type { DesignerTotals } from "../../utils/designer.util";
import type { ButtonVariant } from "../../types";
import PageLoader from "../../components/PageLoader/PageLoader";
import DesignerSummaryCard from "../shared/DesignerSummaryCard";

type ActionId = "buy" | "preview";

interface ActionItem {
  id: ActionId;
  title: string;
  icon: ReactNode;
  variant: ButtonVariant;
}
const ACTIONS: ActionItem[] = [
  {
    id: "buy",
    title: "Comprar ahora",
    icon: <ShoppingCart size={18} strokeWidth={2} />,
    variant: "primary",
  },
  {
    id: "preview",
    title: "Vista previa 3D",
    icon: <Eye size={18} strokeWidth={2} />,
    variant: "outline",
  },
];

interface SpecItem {
  Icon: LucideIcon;
  title: string;
  value: ReactNode;
}

const toSpecGridItem = ({ Icon, title, value }: SpecItem): SpecGridItem => ({
  label: title,
  value,
  icon: <Icon size={16} strokeWidth={2} />,
});

function buildSpecItems(product: Product): SpecItem[] {
  const specItems: SpecItem[] = [];
  if (product.tecnologia) {
    specItems.push({
      Icon: Cpu,
      title: "Tecnología",
      value: product.tecnologia,
    });
  }
  if (product.materiales?.length > 0) {
    specItems.push({
      Icon: Box,
      title: "Materiales",
      value: <TagList items={product.materiales} ariaLabel="Materiales" />,
    });
  }
  if (product.specs) {
    const {
      dimensiones,
      dificultad,
      tiempoImpresion,
      soportes,
      configuracion,
    } = product.specs;
    specItems.push(
      { Icon: Ruler, title: "Dimensiones", value: dimensiones },
      { Icon: Gauge, title: "Dificultad", value: dificultad },
      {
        Icon: Clock,
        title: "Tiempo de Impresión",
        value: formatPrintHours(tiempoImpresion),
      },
      { Icon: Wrench, title: "Soportes", value: soportes },
      {
        Icon: SlidersHorizontal,
        title: "Configuración",
        value: `Layer: ${configuracion.layer} · Infill: ${configuracion.infill}`,
      },
    );
  }
  if (product.pesoGramos != null) {
    specItems.push({
      Icon: Weight,
      title: "Peso",
      value: formatPesoGramos(product.pesoGramos),
    });
  }
  return specItems;
}

function DetailProduct() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resumen, setResumen] = useState<DesignerResumen | null>(null);
  const { toasts, addToast, removeToast } = useToast();
  const estadoCompra = useEstadoCompraDiseno(product?.id, {
    ownerId: product?.designerId,
    addToast,
  });
  const descarga = useCompraDescarga(addToast, estadoCompra.refresh);
  const { requireAuth } = useRequireAuth();

  useEffect(() => {
    if (!id) return;
    productService
      .getById(id)
      .then((found) => {
        setErrorMessage(null);
        setProduct(found);
      })
      .catch((error: unknown) => {
        setProduct(null);
        setErrorMessage(
          isNotFoundError(error)
            ? "Producto no encontrado."
            : getErrorMessage(error, "No se pudo cargar el producto"),
        );
      })
      .finally(() => setLoading(false));
  }, [id, addToast]);

  const designerId = product?.designerId;

  // Estadísticas del diseñador agregadas en servidor; si falla, se usan las del producto actual.
  useEffect(() => {
    if (!designerId) return;
    const controller = new AbortController();
    productService
      .getResumenDisenador(designerId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResumen(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setResumen(null);
      });
    return () => controller.abort();
  }, [designerId]);

  if (loading)
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );
  if (!product)
    return (
      <Layout>
        <EmptyState
          size="lg"
          title={errorMessage ?? "Producto no encontrado."}
        />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </Layout>
    );

  // El resumen puede ser de un diseñador anterior mientras se navega entre productos.
  const designerTotals: DesignerTotals =
    resumen?.designer.id === product.designerId
      ? {
          designs: resumen.totalDisenos,
          downloads: resumen.totalDescargas,
          avgRating: resumen.ratingPromedio,
        }
      : {
          designs: 1,
          downloads: product.downloads,
          avgRating: product.rating,
        };

  const esPlano = esPlanoTecnico(product.categoria);

  const handleAction = (actionId: ActionId) => {
    if (actionId === "preview") navigate(`/product/${id}/preview`);
    else if (!requireAuth()) return;
    // Los planos solo admiten descarga y una descarga pendiente se paga con la misma compra.
    else if (esPlano || estadoCompra.pendientePago)
      void descarga.comprar(product.id);
    else navigate(`/product/${id}/purchase`);
  };

  const actionItems: ButtonGroupItem[] = ACTIONS.filter((a) =>
    a.id === "buy" ? !estadoCompra.comprado : !esPlano,
  ).map((a) => ({
    key: a.id,
    title:
      a.id === "buy" && estadoCompra.pendientePago ? "Completar pago" : a.title,
    variant: a.variant,
    size: "lg",
    fullWidth: true,
    icon: a.icon,
    loading: a.id === "buy" && descarga.processing,
    disabled: descarga.processing,
    onClick: () => handleAction(a.id),
  }));

  const compraId = estadoCompra.compraId;
  const specItems = buildSpecItems(product);

  return (
    <Layout gap="lg">
      <Grid columns={2} gap="lg">
        <MediaFrame height="lg" fit="cover">
          <img src={product.imageUrl} alt={product.title} />
        </MediaFrame>

        <Card
          as="section"
          variant="section"
          size="lg"
          headingLevel={1}
          title={product.title}
          meta={
            <Rating
              value={product.rating}
              decimals={1}
              caption={`(${product.reviewCount} reseñas)`}
            />
          }
        >
          <Text tone="muted">
            ↓ {formatDownloads(product.downloads)} descargas
          </Text>
          <Stack direction="row" gap="sm">
            <Text size="xl" tone="accent" weight="bold">
              {formatPrice(product.price)}
            </Text>
            <Tag
              label={product.format}
              appearance="solid"
              shape="pill"
              size="sm"
            />
          </Stack>

          {estadoCompra.comprado && compraId && (
            <InlineAlert
              variant="success"
              title="Ya compraste este diseño"
              actionsLayout="stacked"
              actions={
                <>
                  <Button
                    title="Descargar"
                    variant="primary"
                    size="lg"
                    fullWidth
                    icon={<Download size={18} strokeWidth={2} />}
                    loading={estadoCompra.descargando}
                    onClick={() =>
                      void estadoCompra.descargar(
                        compraId,
                        buildDescargaFileName(product.title, product.format),
                      )
                    }
                  />
                  <Button
                    title="Ver mis compras"
                    variant="outline"
                    size="lg"
                    fullWidth
                    to="/account/purchases"
                  />
                </>
              }
            />
          )}
          <ButtonGroup direction="column" items={actionItems} />
          {descarga.pendingCompraId && (
            <ButtonGroup
              direction="column"
              items={[
                {
                  key: "retry",
                  title: "Reintentar pago",
                  variant: "primary",
                  size: "lg",
                  fullWidth: true,
                  loading: descarga.paying,
                  onClick: descarga.reintentarPago,
                },
                {
                  key: "purchases",
                  title: "Ir a Mis Compras",
                  variant: "ghost",
                  size: "lg",
                  fullWidth: true,
                  to: "/account/purchases",
                },
              ]}
            />
          )}
        </Card>
      </Grid>

      <Card as="section" variant="section" headingLevel={2} title="Descripción">
        <Text as="p" size="md">
          {product.description}
        </Text>
      </Card>

      {specItems.length > 0 && (
        <Card
          as="section"
          variant="section"
          headingLevel={2}
          title="Especificaciones Técnicas"
        >
          <SpecGrid items={specItems.map(toSpecGridItem)} />
        </Card>
      )}

      <Card as="section" variant="section" headingLevel={2} title="Diseñador">
        <DesignerSummaryCard
          designer={product.designer}
          totals={designerTotals}
          onViewProfile={() =>
            navigate(rutaPerfilDisenador(product.designer.name))
          }
        />
      </Card>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}

export default DetailProduct;
