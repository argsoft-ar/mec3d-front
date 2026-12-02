import { useCallback, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { SlidersHorizontal, RotateCw } from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Header from "../../components/Header/Header";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import Button from "../../components/Button/Button";
import ProductCard from "../../components/ProductCard/ProductCard";
import ProductCardSkeleton from "../../components/ProductCard/ProductCardSkeleton";
import FilterPanel from "../../components/Filter/FilterPanel";
import {
  DEFAULT_FILTER_STATE,
  type FilterState,
} from "../../components/Filter/FilterPanel.types";
import type { BreadcrumbItem } from "../../components/Breadcrumb/Breadcrumb";
import { productService } from "../../services/product.service";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useInfiniteList } from "../../hooks/useInfiniteList";
import {
  buildProductListParams,
  productListParamsKey,
} from "../../utils/product-filter.util";
import type { PageFetcher, Product } from "../../interfaces";
import "./ProductsPage.css";

const PAGE_SIZE = 12;
const SKELETON_COUNT = 8;
const SKELETON_MORE_COUNT = 4;
const SEARCH_DEBOUNCE_MS = 300;

function ProductsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const category = searchParams.get("category") ?? "";

  const [filters, setFilters] = useState<FilterState>({
    ...DEFAULT_FILTER_STATE,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Los campos de texto se debouncean; rating y orden se aplican al instante.
  const search = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS);
  const priceMin = useDebouncedValue(filters.priceMin, SEARCH_DEBOUNCE_MS);
  const priceMax = useDebouncedValue(filters.priceMax, SEARCH_DEBOUNCE_MS);
  const { rating, sortBy } = filters;

  const params = useMemo(
    () =>
      buildProductListParams(
        { search, priceMin, priceMax, rating, sortBy },
        category,
      ),
    [search, priceMin, priceMax, rating, sortBy, category],
  );

  const fetcher = useCallback<PageFetcher<Product>>(
    (page, limit, signal) =>
      productService.getAll({ ...params, page, limit }, signal),
    [params],
  );

  const {
    items: products,
    total,
    loading,
    loadingMore,
    hasMore,
    error,
    retry,
    sentinelRef,
  } = useInfiniteList<Product>({
    fetcher,
    limit: PAGE_SIZE,
    resetKey: productListParamsKey(params),
    errorMessage: "No se pudieron cargar los productos",
  });

  const breadcrumbItems: BreadcrumbItem[] = category
    ? [
        { label: "Inicio", path: "/" },
        { label: "Explorar", path: "/explore" },
        { label: category },
      ]
    : [{ label: "Inicio", path: "/" }, { label: "Explorar" }];

  const retryButton = (
    <Button
      title="Reintentar"
      variant="outline"
      size="sm"
      className="products-page__retry"
      icon={<RotateCw size={16} strokeWidth={1.5} />}
      onClick={retry}
    />
  );

  const renderProducts = () => {
    if (loading) {
      return (
        <div className="products-page__grid">
          <ProductCardSkeleton count={SKELETON_COUNT} />
        </div>
      );
    }
    if (products.length === 0) {
      return (
        <div className="products-page__empty">
          <p className="products-page__empty-title">
            {error ?? "No se encontraron productos"}
          </p>
          <p className="products-page__empty-subtitle">
            {error
              ? "Esperá unos segundos e intentá de nuevo."
              : "Intentá ajustar los filtros o buscar otro término."}
          </p>
          {error && retryButton}
        </div>
      );
    }
    return (
      <>
        <div className="products-page__grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              imageUrl={product.imageUrl}
              title={product.title}
              description={product.description}
              rating={product.rating}
              downloads={product.downloads}
              price={product.price}
              tecnologia={product.tecnologia}
              materiales={product.materiales}
              onClick={() => navigate(`/product/${product.id}`)}
            />
          ))}
          {hasMore && (
            <ProductCardSkeleton
              ref={sentinelRef}
              count={loadingMore ? SKELETON_MORE_COUNT : 1}
            />
          )}
        </div>
        {error && (
          <div className="products-page__load-error" role="alert">
            <p className="products-page__load-error-text">{error}</p>
            {retryButton}
          </div>
        )}
      </>
    );
  };

  return (
    <Layout>
      <Breadcrumb items={breadcrumbItems} />

      {category ? (
        <Header
          title="Categoría:"
          accentText={category}
          subtitle="Explorá todos los productos en esta categoría."
        />
      ) : (
        <Header
          title="Explorar"
          accentText="piezas 3D"
          subtitle="Descubrí miles de diseños listos para imprimir."
        />
      )}

      <FilterPanel
        state={filters}
        onChange={setFilters}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <div className="products-page__body">
        <div className="products-page__content">
          <div className="products-page__toolbar">
            <button
              type="button"
              className="products-page__filters-toggle"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir filtros"
            >
              <SlidersHorizontal size={16} strokeWidth={1.5} />
              Filtros
            </button>

            {!loading && !(error && products.length === 0) && (
              <p className="products-page__count">
                {total} {total === 1 ? "resultado" : "resultados"}
              </p>
            )}
          </div>

          {renderProducts()}
        </div>
      </div>
    </Layout>
  );
}

export default ProductsPage;
