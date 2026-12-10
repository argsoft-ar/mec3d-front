import { useCallback, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { RotateCw } from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Header from "../../components/Header/Header";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import Button from "../../components/Button/Button";
import EmptyState from "../../components/EmptyState/EmptyState";
import Grid from "../../components/Grid/Grid";
import SkeletonCard from "../../components/Skeleton/SkeletonCard";
import Stack from "../../components/Stack/Stack";
import Text from "../../components/Text/Text";
import FilterPanel from "../../components/Filter/FilterPanel";
import FilterPanelTrigger from "../../components/Filter/FilterPanelTrigger";
import type { FilterField } from "../../components/Filter/FilterPanel.types";
import type { BreadcrumbItem } from "../../components/Breadcrumb/Breadcrumb";
import { productService } from "../../services/product.service";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useInfiniteList } from "../../hooks/useInfiniteList";
import {
  buildProductListParams,
  productListParamsKey,
} from "../../utils/product-filter.util";
import {
  DEFAULT_PRODUCT_FILTER_STATE,
  type PageFetcher,
  type Product,
  type ProductFilterSortBy,
  type ProductFilterState,
} from "../../interfaces";
import type { SelectOption } from "../../types";
import ProductCatalogCard from "../shared/ProductCatalogCard";

const PAGE_SIZE = 12;
const SKELETON_COUNT = 8;
const SKELETON_MORE_COUNT = 4;
const SEARCH_DEBOUNCE_MS = 300;

const SORT_OPTIONS: (SelectOption & { value: ProductFilterSortBy })[] = [
  { value: "relevance", label: "Más recientes" },
  { value: "price_asc", label: "Precio: menor a mayor" },
  { value: "price_desc", label: "Precio: mayor a menor" },
  { value: "rating", label: "Mejor calificados" },
  { value: "downloads", label: "Más descargados" },
];

function isSortBy(value: string): value is ProductFilterSortBy {
  return SORT_OPTIONS.some((opt) => opt.value === value);
}

function isDefaultFilterState(state: ProductFilterState): boolean {
  return (
    Object.keys(DEFAULT_PRODUCT_FILTER_STATE) as (keyof ProductFilterState)[]
  ).every((key) => state[key] === DEFAULT_PRODUCT_FILTER_STATE[key]);
}

function ProductsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const category = searchParams.get("category") ?? "";

  const [filters, setFilters] = useState<ProductFilterState>({
    ...DEFAULT_PRODUCT_FILTER_STATE,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  const setFilter = useCallback(
    <K extends keyof ProductFilterState>(
      key: K,
      value: ProductFilterState[K],
    ) => setFilters((prev) => ({ ...prev, [key]: value })),
    [],
  );

  const filterFields = useMemo<FilterField[]>(
    () => [
      {
        kind: "search",
        id: "filter-search",
        label: "Buscar",
        placeholder: "Buscar productos...",
        value: filters.search,
        onChange: (value) => setFilter("search", value),
      },
      {
        kind: "number-range",
        id: "filter-price",
        label: "Precio",
        min: 0,
        from: {
          label: "Mínimo",
          placeholder: "0",
          value: filters.priceMin,
          onChange: (value) => setFilter("priceMin", value),
        },
        to: {
          label: "Máximo",
          placeholder: "∞",
          value: filters.priceMax,
          onChange: (value) => setFilter("priceMax", value),
        },
      },
      {
        kind: "rating",
        id: "filter-rating",
        label: "Calificación mínima",
        value: filters.rating,
        onChange: (value) => setFilter("rating", value),
      },
      {
        kind: "select",
        id: "filter-sort",
        label: "Ordenar por",
        options: SORT_OPTIONS,
        emptyOptionLabel: null,
        value: filters.sortBy,
        onChange: (value) => {
          if (isSortBy(value)) setFilter("sortBy", value);
        },
      },
    ],
    [filters, setFilter],
  );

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
      icon={<RotateCw size={16} strokeWidth={1.5} />}
      onClick={retry}
    />
  );

  const renderProducts = () => {
    if (loading) {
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
          tone="strong"
          title={error ?? "No se encontraron productos"}
          description={
            error
              ? "Esperá unos segundos e intentá de nuevo."
              : "Intentá ajustar los filtros o buscar otro término."
          }
          actions={error ? retryButton : undefined}
        />
      );
    }
    return (
      <>
        <Grid>
          {products.map((product) => (
            <ProductCatalogCard
              key={product.id}
              product={product}
              onOpen={() => navigate(`/product/${product.id}`)}
            />
          ))}
          {hasMore && (
            <SkeletonCard
              ref={sentinelRef}
              count={loadingMore ? SKELETON_MORE_COUNT : 1}
            />
          )}
        </Grid>
        {error && <EmptyState size="md" title={error} actions={retryButton} />}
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
        layout="panel"
        fields={filterFields}
        onReset={() => setFilters({ ...DEFAULT_PRODUCT_FILTER_STATE })}
        hasActiveFilters={!isDefaultFilterState(filters)}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <Stack gap="lg">
        <Stack direction="row" justify="end" gap="md">
          <FilterPanelTrigger onOpen={() => setDrawerOpen(true)} />
          {!loading && !(error && products.length === 0) && (
            <Text tone="muted">
              {total} {total === 1 ? "resultado" : "resultados"}
            </Text>
          )}
        </Stack>

        {renderProducts()}
      </Stack>
    </Layout>
  );
}

export default ProductsPage;
