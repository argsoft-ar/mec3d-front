import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { RotateCw } from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import DesignerHeroCard from "../../components/DesignerHeroCard/DesignerHeroCard";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import ProductCard from "../../components/ProductCard/ProductCard";
import ProductCardSkeleton from "../../components/ProductCard/ProductCardSkeleton";
import PageLoader from "../../components/PageLoader/PageLoader";
import { productService } from "../../services/product.service";
import { getErrorMessage, isNotFoundError } from "../../services/http.client";
import { useInfiniteList } from "../../hooks/useInfiniteList";
import type {
  DesignerResumen,
  PageFetcher,
  Product,
} from "../../interfaces";
import type { BreadcrumbItem } from "../../components/Breadcrumb/Breadcrumb";
import "./Profile.css";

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
        <p>{current.error ?? NOT_FOUND_MESSAGE}</p>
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
      className="profile__retry"
      icon={<RotateCw size={16} strokeWidth={1.5} />}
      onClick={retry}
    />
  );

  const renderProducts = () => {
    if (loadingProducts) {
      return (
        <div className="profile__grid">
          <ProductCardSkeleton count={SKELETON_COUNT} />
        </div>
      );
    }
    if (products.length === 0) {
      return (
        <div className="profile__empty">
          <p className="profile__empty-title">
            {productsError ?? "Este diseñador todavía no publicó diseños."}
          </p>
          {productsError && retryButton}
        </div>
      );
    }
    return (
      <>
        <div className="profile__grid">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              imageUrl={p.imageUrl}
              title={p.title}
              description={p.description}
              rating={p.rating}
              downloads={p.downloads}
              price={p.price}
              tecnologia={p.tecnologia}
              materiales={p.materiales}
              onClick={() => navigate(`/product/${p.id}`)}
            />
          ))}
          {hasMore && (
            <ProductCardSkeleton
              ref={sentinelRef}
              count={loadingMore ? SKELETON_MORE_COUNT : 1}
            />
          )}
        </div>
        {productsError && retryButton}
      </>
    );
  };

  return (
    <Layout>
      <div className="profile">
        <Breadcrumb items={breadcrumbItems} />

        <Card variant="default" disableHover>
          <DesignerHeroCard
            initials={designer.initials}
            name={designer.name}
            tagline={designer.tagline}
            stats={{
              designs: resumen.totalDisenos,
              downloads: resumen.totalDescargas,
              avgRating: resumen.ratingPromedio,
            }}
          />
        </Card>

        <section className="profile__section">
          <h2 className="profile__section-title">Diseños de {designer.name}</h2>
          {renderProducts()}
        </section>
      </div>
    </Layout>
  );
}

export default Profile;