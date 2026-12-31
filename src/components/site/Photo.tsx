import { imageSrcSet, imageUrl } from "@/lib/image-url";
import { useCms, usePhoto } from "@/hooks/use-cms";
import { ARTIST_LABEL } from "@/lib/site";
import { imageDisclosure } from "@/lib/image-disclosure";
import { ProgressiveImage } from "./ProgressiveImage";
import { cn } from "@/lib/utils";

interface PhotoSource {
  src: string;
  srcSm: string;
  alt: string;
}

export function ArtistLabel({
  className,
  text = ARTIST_LABEL,
  imageSrc,
}: {
  className?: string;
  text?: string;
  imageSrc?: string | undefined;
}) {
  const disclosure = imageDisclosure(useCms().brand, imageSrc, text);
  if (!disclosure) return null;
  return (
    <span
      className={cn(
        "pointer-events-none absolute bottom-3 right-3 z-10 bg-forest-deep/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground backdrop-blur-sm",
        className,
      )}
    >
      {disclosure}
    </span>
  );
}

export function Photo({
  image,
  className,
  imgClassName,
  override,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  label = true,
  labelText,
  zoom = true,
}: {
  image: PhotoSource;
  className?: string;
  imgClassName?: string;
  override?: { url?: string | undefined; alt?: string | undefined };
  sizes?: string;
  priority?: boolean;
  label?: boolean;
  labelText?: string;
  zoom?: boolean;
}) {
  const resolve = usePhoto();
  const url = imageUrl(override?.url);
  image = url ? { ...image, src: url, srcSm: url } : resolve(image);
  if (override?.alt?.trim()) image = { ...image, alt: override.alt.trim() };
  return (
    <figure
      className={cn(
        "aarvana-image-frame group/photo relative overflow-hidden bg-secondary",
        className,
      )}
    >
      <ProgressiveImage
        src={image.src}
        srcSet={imageSrcSet(image.src, image.srcSm)}
        sizes={sizes}
        alt={image.alt}
        width={1672}
        height={941}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={cn(
          "h-full w-full object-cover",
          zoom &&
            "transition-transform duration-[1600ms] ease-out group-hover/photo:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/photo:scale-100",
          imgClassName,
        )}
      />
      {label ? (
        <ArtistLabel imageSrc={image.src} {...(labelText ? { text: labelText } : {})} />
      ) : null}
    </figure>
  );
}
