import type { AvatarProps } from "./Avatar.types";
import "./Avatar.css";

/** Círculo con iniciales. */
function Avatar({
  initials,
  size = "md",
  label,
  className = "",
}: Readonly<AvatarProps>) {
  const classes = `avatar avatar--${size} ${className}`.trim();

  // Con nombre: las iniciales son la abreviatura del nombre (`<abbr title>`), elemento
  // nativo de texto (un `<img>` no puede contener las iniciales). Sin nombre: decorativo.
  if (label) {
    return (
      <abbr className={classes} title={label}>
        {initials}
      </abbr>
    );
  }
  return (
    <span className={classes} aria-hidden="true">
      {initials}
    </span>
  );
}

export default Avatar;
