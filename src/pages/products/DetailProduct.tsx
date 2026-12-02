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
  type LucideIcon,
} from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import DesignerHeroCard from "../../components/DesignerHeroCard/DesignerHeroCard";
import MaterialTagList from "../../components/MaterialTag/MaterialTagList";
import ToastContainer from "../../components/Toast/ToastContainer";
import YaCompradoNotice from "../../components/YaCompradoNotice/YaCompradoNotice";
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
import type { ButtonVariant } from "../../types";
import PageLoader from "../../components/PageLoader/PageLoader";
import "./DetailProduct.css";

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

interface StarProps {
  rating: number;
}

function Stars({ rating }: Readonly<StarProps>) {
  const filled = Math.round(rating);
  return (
    <span
      className="detail-product__stars"
      aria-label={`${rating} de 5 estrellas`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={
            i < filled
              ? "detail-product__star detail-product__star--filled"
              : "detail-product__star detail-product__star--empty"
          }
        >
          {i < filled ? "★" : "☆"}
        </span>
      ))}
    </span>
  );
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
        <p className="detail-product__message">
          {errorMessage ?? "Producto no encontrado."}
        </p>
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </Layout>
    );

  // El resumen puede ser de un diseñador anterior mientras se navega entre productos.
  const designerStats =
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
  const actions = ACTIONS.filter((a) =>
    a.id === "buy" ? !estadoCompra.comprado : !esPlano,
  ).map((a) =>
    a.id === "buy" && estadoCompra.pendientePago
      ? { ...a, title: "Completar pago" }
      : a,
  );

  const handleAction = (actionId: ActionId) => {
    if (actionId === "preview") navigate(`/product/${id}/preview`);
    else if (!requireAuth()) return;
    // Los planos solo admiten descarga y una descarga pendiente se paga con la misma compra.
    else if (esPlano || estadoCompra.pendientePago)
      void descarga.comprar(product.id);
    else navigate(`/product/${id}/purchase`);
  };

  const handleDescargar = (compraId: string) => {
    void estadoCompra.descargar(
      compraId,
      buildDescargaFileName(product.title, product.format),
    );
  };

  const specItems: SpecItem[] = [];
  if (product.tecnologia) {
    specItems.push({
      Icon: Cpu,
      title: "Tecnología",
      value: <span>{product.tecnologia}</span>,
    });
  }
  if (product.materiales?.length > 0) {
    specItems.push({
      Icon: Box,
      title: "Materiales",
      value: <MaterialTagList items={product.materiales} />,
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
      { Icon: Ruler, title: "Dimensiones", value: <span>{dimensiones}</span> },
      { Icon: Gauge, title: "Dificultad", value: <span>{dificultad}</span> },
      {
        Icon: Clock,
        title: "Tiempo de Impresión",
        value: <span>{formatPrintHours(tiempoImpresion)}</span>,
      },
      { Icon: Wrench, title: "Soportes", value: <span>{soportes}</span> },
      {
        Icon: SlidersHorizontal,
        title: "Configuración",
        value: (
          <span>{`Layer: ${configuracion.layer} · Infill: ${configuracion.infill}`}</span>
        ),
      },
    );
  }
  if (product.pesoGramos != null) {
    specItems.push({
      Icon: Weight,
      title: "Peso",
      value: <span>{formatPesoGramos(product.pesoGramos)}</span>,
    });
  }

  return (
    <Layout>
      <div className="detail-product">
        {/* Hero */}
        <section className="detail-product__hero">
          {/* Left: image */}
          <div className="detail-product__image-wrapper">
            <img
              className="detail-product__image"
              src={product.imageUrl}
              alt={product.title}
            />
          </div>

          {/* Right: info */}
          <div className="detail-product__info">
            <h1 className="detail-product__title">{product.title}</h1>

            {/* Rating */}
            <div className="detail-product__rating-row">
              <Stars rating={product.rating} />
              <span>{product.rating}</span>
              <span>({product.reviewCount} reseñas)</span>
            </div>

            {/* Downloads */}
            <div className="detail-product__downloads">
              <span aria-hidden="true">↓</span>
              <span>{formatDownloads(product.downloads)} descargas</span>
            </div>

            {/* Price + format */}
            <div className="detail-product__price-row">
              <span className="detail-product__price">
                {formatPrice(product.price)}
              </span>
              <span className="detail-product__format-badge">
                {product.format}
              </span>
            </div>

            {/* Actions */}
            {estadoCompra.comprado && estadoCompra.compraId && (
              <YaCompradoNotice
                compraId={estadoCompra.compraId}
                onDescargar={handleDescargar}
                descargando={estadoCompra.descargando}
                size="large"
              />
            )}
            <div className="detail-product__actions">
              {actions.map((action) => (
                <Button
                  key={action.id}
                  variant={action.variant}
                  size="lg"
                  title={action.title}
                  fullWidth={true}
                  icon={action.icon}
                  iconPosition="left"
                  loading={action.id === "buy" && descarga.processing}
                  disabled={descarga.processing}
                  onClick={() => handleAction(action.id)}
                />
              ))}
            </div>
            {descarga.pendingCompraId && (
              <div className="detail-product__actions">
                <Button
                  title="Reintentar pago"
                  variant="primary"
                  size="lg"
                  fullWidth={true}
                  loading={descarga.paying}
                  onClick={descarga.reintentarPago}
                />
                <Button
                  title="Ir a Mis Compras"
                  variant="ghost"
                  size="lg"
                  fullWidth={true}
                  onClick={() => navigate("/account/purchases")}
                />
              </div>
            )}
          </div>
        </section>

        <section className="description_">
          <h2 className="detail-product__section-title">Descripción</h2>
          <p className="detail-product__description">{product.description}</p>
        </section>

        {/* Especificaciones Técnicas */}
        {specItems.length > 0 && (
          <section className="detail-product__section">
            <h2 className="detail-product__section-title">
              Especificaciones Técnicas
            </h2>
            <SpecGrid items={specItems.map(toSpecGridItem)} />
          </section>
        )}

        {/* Diseñador */}
        <section className="detail-product__section">
          <h2 className="detail-product__section-title">Diseñador</h2>
          <Card variant="default">
            <DesignerHeroCard
              initials={product.designer.initials}
              name={product.designer.name}
              tagline={product.designer.tagline}
              stats={designerStats}
              onViewProfile={() =>
                navigate(rutaPerfilDisenador(product.designer.name))
              }
            />
          </Card>
        </section>
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}

export default DetailProduct;
