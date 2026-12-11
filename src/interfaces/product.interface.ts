export interface ArchivoPreviewResponse {
  /** URL firmada de vida corta. */
  url: string;
  /** Segundos de vigencia; null si la URL no expira. */
  expiresIn: number | null;
}

export interface PreviewPublicoResponse {
  /** URL firmada de vida corta al STL simplificado. */
  url: string;
  /** Segundos de vigencia. */
  expiresIn: number;
  /** Formato del archivo servido (el backend devuelve "stl"). */
  format: string;
}

export type EstadoProducto = "disponible" | "vendido" | "pausado";

/** Orden admitido por GET /productos (default del backend: "recientes"). */
export type ProductSortBy =
  | "recientes"
  | "price_asc"
  | "price_desc"
  | "rating"
  | "downloads";

/** Límite máximo de `q` aceptado por GET /productos. */
export const MAX_PRODUCT_QUERY_LENGTH = 100;

/** Mínimo de `q` (ya trimmed) aceptado por GET /productos; con menos responde 400. */
export const MIN_PRODUCT_QUERY_LENGTH = 2;

/** Query de GET /productos. Los valores vacíos/undefined no se envían. */
export interface ProductListParams {
  page?: number;
  /** 1-100 (default 12). */
  limit?: number;
  /** Texto libre (≤100, trimmed). */
  q?: string;
  categoria?: string;
  /** ≥0, hasta 2 decimales; precioMin ≤ precioMax. */
  precioMin?: number;
  precioMax?: number;
  /** 0-5. */
  ratingMin?: number;
  sortBy?: ProductSortBy;
  /** UUID del diseñador: limita el listado a sus diseños. */
  disenadorId?: string;
}

/** Orden elegido en el catálogo ("relevance" se traduce a "recientes" en el backend). */
export type ProductFilterSortBy =
  | "relevance"
  | "price_asc"
  | "price_desc"
  | "rating"
  | "downloads";

/** Estado (sin debounce) de los filtros del catálogo de productos. */
export interface ProductFilterState {
  search: string;
  priceMin: string;
  priceMax: string;
  rating: number;
  sortBy: ProductFilterSortBy;
}

export const DEFAULT_PRODUCT_FILTER_STATE: ProductFilterState = {
  search: "",
  priceMin: "",
  priceMax: "",
  rating: 0,
  sortBy: "relevance",
};

/** Query de GET /productos/mis-disenos. */
export interface MisDisenosParams {
  page?: number;
  limit?: number;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string | null;
}

export interface Diseno {
  id: string;
  disenadorId: string;
  titulo: string;
  categoriaId: number | null;
  archivoUrl: string;
  precioBase: number;
  creadoEn: string;
}

export interface ProductoFisico {
  id: string;
  fabricanteId: string;
  disenoId: string;
  precioFinal: number;
  estado: EstadoProducto;
  creadoEn: string;
}

export interface ProductSpecificaciones {
  dimensiones: string;
  dificultad: string;
  /** Horas enteras (1-500). */
  tiempoImpresion: number;
  soportes: string;
  configuracion: {
    layer: string;
    infill: string;
  };
}

export interface ProductDesigner {
  initials: string;
  name: string;
  tagline: string;
  zonaId?: number | null;
}

/** Diseñador con id, tal como lo devuelve el resumen público. */
export interface DesignerResumenInfo extends ProductDesigner {
  id: string;
}

/** GET /productos/disenadores/:id/resumen y /disenadores/por-nombre/:nombre/resumen. */
export interface DesignerResumen {
  designer: DesignerResumenInfo;
  totalDisenos: number;
  totalDescargas: number;
  ratingPromedio: number;
}

export interface Product {
  id: string;
  designerId: string;
  title: string;
  description: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  downloads: number;
  price: number;
  format: string;
  /** Gramos; null en diseños cargados antes de que el campo fuera obligatorio. */
  pesoGramos: number | null;
  /** Solo viene en GET /productos/mis-disenos (diseñador dueño); nunca en lecturas públicas. */
  archivoUrl?: string;
  categoria?: string;
  /** null en planos técnicos. */
  tecnologia: string | null;
  /** Vacío en planos técnicos. */
  materiales: string[];
  /** null en planos técnicos. */
  specs: ProductSpecificaciones | null;
  designer: ProductDesigner;
}

export type FormatoPlano = "PDF" | "DWG" | "DXF";

interface ProductPayloadBase {
  disenadorId?: string;
  titulo: string;
  descripcion: string;
  imagenUrl: string;
  archivoUrl: string;
  precioBase: number;
  /** Entero entre 1 y 1.000.000. */
  pesoGramos: number;
  formato: string;
  categoria?: string;
}

export interface ModeloProductPayload extends ProductPayloadBase {
  tecnologia: string;
  materiales: string[];
  especificaciones?: ProductSpecificaciones;
}

/** Planos técnicos: el backend rechaza tecnología/materiales/especificaciones. */
export interface PlanoProductPayload extends ProductPayloadBase {
  categoria: "Planos técnicos";
  formato: FormatoPlano;
  tecnologia?: never;
  materiales?: never;
  especificaciones?: never;
}

export type CreateProductPayload = ModeloProductPayload | PlanoProductPayload;

export type PartialUpdateProductPayload = Partial<CreateProductPayload>;
