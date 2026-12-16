import images from "@/content/images.json";
import type { ImagesFile, SiteImage } from "@/lib/types/images";

const byId = new Map<string, SiteImage>(
  (images as ImagesFile).images.map((i) => [i.id, i]),
);

export function getImage(id: string): SiteImage | undefined {
  return byId.get(id);
}

/** Links are at least 44 px tall and wide so they are easy to tap. */
const LINK = "inline-flex min-h-11 min-w-11 items-center justify-center underline";

/**
 * Shows a photo from content/images.json with its credit line, as open licences require.
 * Renders nothing if the id is not there yet, so pages can be built before the photos land.
 */
export default function Photo({
  id,
  className = "",
  priority = false,
  shape = "natural",
}: {
  id: string;
  className?: string;
  priority?: boolean;
  /** natural: the photo's own shape. banner: a wide strip for page headers. card: a 4:3 box. */
  shape?: "natural" | "banner" | "card";
}) {
  const img = byId.get(id);
  if (!img) return null;
  const sizeClass =
    shape === "banner"
      ? "h-48 sm:h-64 lg:h-72"
      : shape === "card"
        ? "aspect-[4/3]"
        : "h-auto";
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img.src}
        width={img.width}
        height={img.height}
        alt={img.alt}
        loading={priority ? "eager" : "lazy"}
        className={`${sizeClass} w-full rounded-2xl object-cover`}
      />
      <figcaption className="mt-1 text-sm text-muted">
        <span className="block">{img.credit}</span>
        <span className="flex flex-wrap gap-x-4">
          {img.licenceUrl ? (
            <a className={LINK} href={img.licenceUrl}>
              {img.licence}
            </a>
          ) : (
            <span className="inline-flex min-h-11 items-center">{img.licence}</span>
          )}
          {img.sourceUrl ? (
            <a className={LINK} href={img.sourceUrl}>
              Original photo
            </a>
          ) : null}
        </span>
      </figcaption>
    </figure>
  );
}
