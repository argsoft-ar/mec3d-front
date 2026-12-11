import Skeleton from "./Skeleton";
import type { SkeletonCardProps } from "./Skeleton.types";
import "./Skeleton.css";

/** Placeholder con la forma de una `Card` con media arriba (grillas de catálogo). */
const SkeletonCard = ({
  count = 1,
  ref,
  media = true,
  lines = 2,
  meta = true,
  footer = true,
  className = "",
}: SkeletonCardProps) => (
  <>
    {Array.from({ length: Math.max(1, count) }, (_, i) => (
      <div
        key={i}
        ref={i === 0 ? ref : undefined}
        className={`skeleton-card ${className}`.trim()}
        aria-hidden="true"
      >
        {media && <Skeleton shape="media" />}
        <div className="skeleton-card__content">
          <Skeleton shape="title" width="3/4" />
          {Array.from({ length: lines }, (_, line) => (
            <Skeleton
              key={line}
              width={line === lines - 1 && lines > 1 ? "3/5" : "full"}
            />
          ))}
          {meta && <Skeleton shape="meta" width="2/5" />}
          {footer && (
            <div className="skeleton-card__footer">
              <Skeleton width="1/3" />
              <Skeleton shape="title" width="1/4" />
            </div>
          )}
        </div>
      </div>
    ))}
  </>
);

export default SkeletonCard;
