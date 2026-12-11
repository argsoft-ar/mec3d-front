import { Suspense, lazy, useEffect, useState } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Button from "../../components/Button/Button";
import PageLoader from "../../components/PageLoader/PageLoader";
import ToastContainer from "../../components/Toast/ToastContainer";
import Watermark from "../../components/Watermark/Watermark";
import Header from "../../components/Header/Header";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import MediaFrame from "../../components/MediaFrame/MediaFrame";
import EmptyState from "../../components/EmptyState/EmptyState";
import { productService } from "../../services/product.service";
import { getErrorMessage, isNotFoundError } from "../../services/http.client";
import { useToast } from "../../hooks/useToast";
import { usePreview3D } from "../../hooks/usePreview3D";
import { esPlanoTecnico } from "../../utils/product.util";
import type { Preview3DStatus } from "../../hooks/usePreview3D";
import type { Product } from "../../interfaces/product.interface";


const ModelViewer3D = lazy(
  () => import("../../components/ModelViewer3D/ModelViewer3D"),
);

const WATERMARK_TEXT = "MEC3D · VISTA PREVIA";
const DEGRADED_NOTICE =
  "Vista previa de baja calidad. Comprá el diseño para acceder al archivo original.";
const DEGRADED_VIEWER_ERROR =
  "No se pudo mostrar la vista previa. Comprá el diseño para acceder al archivo original.";

const PREVIEW_MESSAGES: Partial<Record<Preview3DStatus, string>> = {
  notFound: "La vista previa de este diseño todavía no está disponible.",
  rateLimited: "Demasiadas solicitudes, intentá en unos minutos.",
  error: "No se pudo cargar la vista previa 3D. Intentá de nuevo más tarde.",
};

function ProductPreview3D() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  // No se pide el archivo hasta confirmar que el producto existe y admite vista previa 3D.
  const previewId =
    product && !esPlanoTecnico(product.categoria) ? id : undefined;
  const preview = usePreview3D(previewId);
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    if (!id) return;
    productService
      .getById(id)
      .then(setProduct)
      .catch((error: unknown) => {
        setProduct(null);
        if (!isNotFoundError(error))
          addToast(
            getErrorMessage(error, "No se pudo cargar el producto"),
            "error",
          );
      })
      .finally(() => setLoading(false));
  }, [id, addToast]);

  if (loading)
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );

  if (!product)
    return (
      <Layout>
        <EmptyState title="Producto no encontrado." size="lg" />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </Layout>
    );

  // PDF/DWG/DXF no tienen vista previa 3D.
  if (esPlanoTecnico(product.categoria))
    return <Navigate to={`/product/${id}`} replace />;

  const renderViewer = () => {
    if (preview.status === "ready" && preview.url) {
      return (
        <>
          <Suspense fallback={<PageLoader label="Cargando visor 3D..." />}>
            <ModelViewer3D
              url={preview.url}
              format={preview.format ?? product.format}
              onPreviewError={preview.renovarSiExpiro}
              errorMessage={
                preview.degradado ? DEGRADED_VIEWER_ERROR : undefined
              }
            />
          </Suspense>
          {preview.degradado && <Watermark text={WATERMARK_TEXT} />}
        </>
      );
    }
    if (preview.status === "loading" || preview.status === "idle") {
      return <PageLoader label="Cargando visor 3D..." />;
    }
    return <EmptyState title={PREVIEW_MESSAGES[preview.status]} />;
  };

  return (
    <Layout>
      <Header
        title={product.title}
        actionsPlacement="end"
        actions={
          <Button
            title="Volver"
            icon={<ArrowLeft size={18} strokeWidth={2} />}
            iconPosition="left"
            variant="ghost"
            onClick={() => navigate(`/product/${id}`)}
          />
        }
        meta={
          preview.degradado &&
          preview.status === "ready" && (
            <InlineAlert variant="info" size="small">
              {DEGRADED_NOTICE}
            </InlineAlert>
          )
        }
      />

      <MediaFrame height="lg">{renderViewer()}</MediaFrame>
    </Layout>
  );
}

export default ProductPreview3D;
