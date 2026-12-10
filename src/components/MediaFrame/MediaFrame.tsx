import type { MediaFrameProps } from "./MediaFrame.types";
import "./MediaFrame.css";

/** Marco con borde y fondo para imágenes o visores (con placeholder si no hay medio). */
function MediaFrame({
  children,
  placeholder,
  height = "md",
  fit = "contain",
  className = "",
}: Readonly<MediaFrameProps>) {
  const hasMedia =
    children !== undefined && children !== null && children !== false;
  return (
    <div
      className={`media-frame media-frame--h-${height} media-frame--${fit} ${className}`.trim()}
    >
      {hasMedia ? (
        children
      ) : (
        <p className="media-frame__placeholder">{placeholder}</p>
      )}
    </div>
  );
}

export default MediaFrame;
