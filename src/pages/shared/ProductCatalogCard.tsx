import Card from "../../components/Card/Card";
import Rating from "../../components/Rating/Rating";
import TagList from "../../components/Tag/TagList";
import Text from "../../components/Text/Text";
import type { Product } from "../../interfaces";
import { formatDownloads, formatPrice } from "../../utils/format.util";

const MAX_VISIBLE_MATERIALES = 3;

interface ProductCatalogCardProps {
  readonly product: Product;
  /** Abre el detalle del diseño; hace la card interactiva. */
  readonly onOpen?: () => void;
}

/**
 * Mapeo de dominio Producto → `Card` genérica (catálogo: Home, Explorar, Perfil).
 * Solo traduce datos a slots; el aspecto vive en `Card` (`media` arriba + `outlined`).
 */
function ProductCatalogCard({ product, onOpen }: ProductCatalogCardProps) {
  const { title, description, imageUrl, rating, downloads, price } = product;
  const tecnologia = product.tecnologia;
  const materiales = product.materiales ?? [];
  const hasTags = Boolean(tecnologia) || materiales.length > 0;

  return (
    <Card
      as="article"
      variant="outlined"
      media={<img src={imageUrl} alt={title} />}
      mediaOverlay
      title={title}
      titleLines={2}
      meta={
        hasTags ? (
          <>
            {tecnologia && (
              <Text size="xs" weight="semibold">
                {tecnologia}
              </Text>
            )}
            {materiales.length > 0 && (
              <TagList
                items={materiales}
                max={MAX_VISIBLE_MATERIALES}
                size="sm"
                ariaLabel="Materiales"
              />
            )}
          </>
        ) : undefined
      }
      text={description}
      textLines={2}
      fullHeight
      onClick={onOpen}
      footerDivider={false}
      footerAlign="between"
      footer={
        <>
          <Text tone="muted">↓ {formatDownloads(downloads)}</Text>
          <Text size="md" tone="accent" weight="bold">
            {formatPrice(price)}
          </Text>
        </>
      }
    >
      <Rating value={rating} />
    </Card>
  );
}

export default ProductCatalogCard;
