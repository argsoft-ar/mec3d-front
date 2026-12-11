import type { SkeletonProps } from "./Skeleton.types";
import "./Skeleton.css";

const WIDTH_CLASS: Record<NonNullable<SkeletonProps["width"]>, string> = {
  full: "full",
  "3/4": "75",
  "3/5": "60",
  "2/5": "40",
  "1/3": "30",
  "1/4": "25",
};

/** Bloque placeholder con brillo animado. Decorativo (`aria-hidden`). */
function Skeleton({
  shape = "text",
  width = "full",
  className = "",
}: Readonly<SkeletonProps>) {
  return (
    <div
      className={`skeleton skeleton--${shape} skeleton--w-${WIDTH_CLASS[width]} ${className}`.trim()}
      aria-hidden="true"
    />
  );
}

export default Skeleton;
