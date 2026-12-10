import type { AvatarProps } from "./Avatar.types";
import "./Avatar.css";

/** Círculo con iniciales. */
function Avatar({
  initials,
  size = "md",
  label,
  className = "",
}: Readonly<AvatarProps>) {
  return (
    <span
      className={`avatar avatar--${size} ${className}`.trim()}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {initials}
    </span>
  );
}

export default Avatar;
