import type { ProductCardSkeletonProps } from "./ProductCardSkeleton.types";
import "./ProductCardSkeleton.css";

const ProductCardSkeleton = ({
  count = 1,
  ref,
  className = "",
}: ProductCardSkeletonProps) => (
  <>
    {Array.from({ length: Math.max(1, count) }, (_, i) => (
      <div
        key={i}
        ref={i === 0 ? ref : undefined}
        className={`product-card-skeleton ${className}`.trim()}
        aria-hidden="true"
      >
        <div className="product-card-skeleton__image skeleton-block" />
        <div className="product-card-skeleton__info">
          <div className="product-card-skeleton__title skeleton-block" />
          <div className="product-card-skeleton__desc skeleton-block" />
          <div className="product-card-skeleton__desc skeleton-block" />
          <div className="product-card-skeleton__rating skeleton-block" />
          <div className="product-card-skeleton__footer">
            <div className="product-card-skeleton__footer-left skeleton-block" />
            <div className="product-card-skeleton__footer-right skeleton-block" />
          </div>
        </div>
      </div>
    ))}
  </>
);

export default ProductCardSkeleton;
