import manifest from "../../data/film-manifest.json";
import { findPrint, printSizes, srcSet } from "../../utils/film";

export function FilmImage({
  id,
  sizes = printSizes,
  priority = false,
  alt,
  className,
  onError,
}) {
  const print = findPrint(manifest, id);
  if (!print) return null;
  const full = print.variants.at(-1);
  return (
    <img
      className={className}
      style={{
        "--print-position": print.objectPosition,
        "--native-w": full.width,
        maxInlineSize: "min(100%, calc(var(--native-w) * 1px / var(--dpr, 1)))",
      }}
      src={full.src}
      srcSet={srcSet(print)}
      sizes={sizes}
      width={full.width}
      height={full.height}
      alt={alt ?? print.alt ?? ""}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      draggable={false}
      onError={onError}
    />
  );
}
