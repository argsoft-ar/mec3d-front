import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { RotateCw } from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Button from "../../components/Button/Button";
import ButtonGroup from "../../components/ButtonGroup/ButtonGroup";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import Card from "../../components/Card/Card";
import EmptyState from "../../components/EmptyState/EmptyState";
import Grid from "../../components/Grid/Grid";
import SkeletonCard from "../../components/Skeleton/SkeletonCard";
import PageLoader from "../../components/PageLoader/PageLoader";
import { productService } from "../../services/product.service";
import { getErrorMessage, isNotFoundError } from "../../services/http.client";
import { useInfiniteList } from "../../hooks/useInfiniteList";
import type { DesignerResumen, PageFetcher, Product } from "../../interfaces";
import type { BreadcrumbItem } from "../../components/Breadcrumb/Breadcrumb";
import DesignerSummaryCard from "../shared/DesignerSummaryCard";
import ProductCatalogCard from "../shared/ProductCatalogCard";

const PAGE_SIZE = 12;
const SKELETON_COUNT = 6;
const SKELETON_MORE_COUNT = 3;
const NOT_FOUND_MESSAGE = "Diseñador no encontrado.";

const BREADCRUMB_ITEMS: BreadcrumbItem[] = [
  { label: "Home", path: "/" },
  { label: "Explorar", path: "/explore" },
];

interface ResumenState {
  /** Nombre al que corresponde este resultado (descarta respuestas de otra ruta). */
  name: string;
  resumen: DesignerResumen | null;
  error: string | null;
}

function Profile() {
  // React Router ya entrega el param decodificado: decodificarlo de nuevo rompe con "%"
  // (URIError) o resuelve otro perfil.
  const { designerName: designerNameParam } = useParams<{
    designerName: string;
  }>();
  const navigate = useNavigate();
  const designerName = (designerNameParam ?? "").trim();

  const [resumenState, setResumenState] = useState<ResumenState | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    productService
      .getResumenDisenadorPorNombre(designerName, controller.signal)
      .then((resumen) => {
        if (controller.signal.aborted) return;
        setResumenState({ name: designerName, resumen, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResumenState({
          name: designerName,
          resumen: null,
          error: isNotFoundError(error)
            ? NOT_FOUND_MESSAGE
            : getErrorMessage(error, "No se pudo cargar el diseñador"),
        });
      });
    return () => controller.abort();
  }, [designerName]);

  const current = resumenState?.name === designerName ? resumenState : null;
  const resumen = current?.resumen ?? null;
  const disenadorId = resumen?.designer.id ?? "";

  const fetcher = useCallback<PageFetcher<Product>>(
    (page, limit, signal) =>
      productService.getAll({ disenadorId, page, limit }, signal),
    [disenadorId],
  );

  const {
    items: products,
    loading: loadingProducts,
    loadingMore,
    hasMore,
    error: productsError,
    retry,
    sentinelRef,
  } = useInfiniteList<Product>({
    fetcher,
    limit: PAGE_SIZE,
    resetKey: disenadorId,
    enabled: disenadorId !== "",
    errorMessage: "No se pudieron cargar los diseños",
  });

  if (!current)
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );

  if (!resumen) {
    return (
      <Layout>
        <EmptyState size="lg" title={current.error ?? NOT_FOUND_MESSAGE} />
      </Layout>
    );
  }

  const { designer } = resumen;
  const breadcrumbItems: BreadcrumbItem[] = [
    ...BREADCRUMB_ITEMS,
    { label: designer.name },
  ];

  const retryButton = (
    <Button
      title="Reintentar"
      variant="outline"
      size="sm"
      icon={<RotateCw size={16} strokeWidth={1.5} />}
      onClick={retry}
    />
  );

  const renderProducts = () => {
    if (loadingProducts) {
      return (
        <Grid>
          <SkeletonCard count={SKELETON_COUNT} />
        </Grid>
      );
    }
    if (products.length === 0) {
      return (
        <EmptyState
          size="lg"
          title={productsError ?? "Este diseñador todavía no publicó diseños."}
          actions={productsError ? retryButton : undefined}
        />
      );
    }
    return (
      <>
        <Grid>
          {products.map((p) => (
            <ProductCatalogCard
              key={p.id}
              product={p}
              onOpen={() => navigate(`/product/${p.id}`)}
            />
          ))}
          {hasMore && (
            <SkeletonCard
              ref={sentinelRef}
              count={loadingMore ? SKELETON_MORE_COUNT : 1}
            />
          )}
        </Grid>
        {productsError && (
          <ButtonGroup align="center">{retryButton}</ButtonGroup>
        )}
      </>
    );
  };

  return (
    <Layout gap="lg">
      <Breadcrumb items={breadcrumbItems} />

      <DesignerSummaryCard
        designer={designer}
        headingLevel={1}
        totals={{
          designs: resumen.totalDisenos,
          downloads: resumen.totalDescargas,
          avgRating: resumen.ratingPromedio,
        }}
      />

      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title={`Diseños de ${designer.name}`}
      >
        {renderProducts()}
      </Card>
    </Layout>
  );
}

export default Profile;
