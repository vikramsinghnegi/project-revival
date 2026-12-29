import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { type GalleryItem } from "@/lib/cms";
import { imageSrcSet } from "@/lib/image-url";
import { imageDisclosure, type ImageDisclosureSettings } from "@/lib/image-disclosure";
import { ProgressiveImage } from "./ProgressiveImage";

export function stepGalleryIndex(index: number, direction: -1 | 1, length: number) {
  return length > 0 ? (index + direction + length) % length : -1;
}

const ratios = ["4 / 3", "3 / 4", "16 / 10", "5 / 4"];
const control = "aarvana-lightbox-control";

export function MasonryGallery({
  images,
  disclosureSettings,
}: {
  images: GalleryItem[];
  disclosureSettings?: ImageDisclosureSettings;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const index = images.findIndex((image) => image.id === selected);
  const current = index >= 0 ? images[index] : undefined;
  const trigger = useRef<HTMLButtonElement | null>(null);
  const touch = useRef<number | null>(null);

  useEffect(() => {
    if (selected !== null && index < 0) setSelected(null);
  }, [selected, index]);

  function step(direction: -1 | 1) {
    setSelected((id) => {
      const at = images.findIndex((image) => image.id === id);
      if (at < 0 || images.length < 2) return id;
      return images[stepGalleryIndex(at, direction, images.length)]?.id ?? null;
    });
  }

  return (
    <>
      {images.length === 0 ? (
        <p className="mt-8 text-muted-foreground">No images in this collection yet.</p>
      ) : (
        <ul className="aarvana-masonry">
          {images.map((image, i) => (
            <li key={image.id}>
              <button
                type="button"
                className="aarvana-gallery-card group"
                aria-label={"View larger: " + image.title}
                onClick={(event) => {
                  trigger.current = event.currentTarget;
                  setSelected(image.id);
                }}
              >
                <span
                  className="aarvana-gallery-image aarvana-image-frame"
                  style={{ aspectRatio: ratios[i % ratios.length] }}
                >
                  <ProgressiveImage
                    src={image.src}
                    srcSet={imageSrcSet(image.src, image.srcSm)}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    alt={image.alt}
                    width={1672}
                    height={941}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none"
                  />
                  <span className="aarvana-image-unavailable">Image unavailable</span>
                  <span className="aarvana-gallery-expand">
                    <Maximize2 className="size-4" aria-hidden="true" />
                  </span>
                </span>
                <span className="aarvana-gallery-caption">
                  {image.theme && <span className="eyebrow text-gold-ink">{image.theme}</span>}
                  <span className="block font-serif text-xl text-primary">{image.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog
        open={!!current}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogPortal>
          <DialogOverlay className="bg-forest-deep/95" />
          <DialogPrimitive.Content
            className="aarvana-lightbox fixed inset-0 z-50 outline-hidden"
            onCloseAutoFocus={(event) => {
              if (trigger.current?.isConnected) {
                event.preventDefault();
                trigger.current.focus();
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                step(event.key === "ArrowRight" ? 1 : -1);
              }
            }}
          >
            <div className="aarvana-lightbox-top">
              <DialogTitle className="font-serif text-2xl text-primary-foreground">
                {current?.title || "Gallery"}
              </DialogTitle>
              <DialogClose className={control} aria-label="Close gallery">
                <X aria-hidden="true" className="size-5" />
              </DialogClose>
            </div>
            <div
              className="aarvana-lightbox-image"
              onTouchStart={(event) => {
                touch.current = event.touches[0]?.clientX ?? null;
              }}
              onTouchCancel={() => {
                touch.current = null;
              }}
              onTouchEnd={(event) => {
                const end = event.changedTouches[0]?.clientX;
                if (
                  touch.current !== null &&
                  end !== undefined &&
                  Math.abs(end - touch.current) > 45
                )
                  step(end < touch.current ? 1 : -1);
                touch.current = null;
              }}
            >
              {current && (
                <ProgressiveImage
                  key={current.id}
                  src={current.src}
                  alt={current.alt}
                  width={1672}
                  height={941}
                  className="h-full w-full object-contain"
                />
              )}
              <span className="aarvana-image-unavailable text-primary-foreground">
                Image unavailable
              </span>
            </div>
            <div className="aarvana-lightbox-bottom">
              <button
                type="button"
                className={control}
                disabled={images.length < 2}
                onClick={() => step(-1)}
                aria-label="Previous image"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <DialogDescription
                className="text-center text-xs text-primary-foreground/85"
                aria-live="polite"
              >
                <span className="block text-sm">
                  {index + 1} / {images.length}
                </span>
                {current && imageDisclosure(disclosureSettings, current.src) && (
                  <span>{imageDisclosure(disclosureSettings, current.src)}</span>
                )}
              </DialogDescription>
              <button
                type="button"
                className={control}
                disabled={images.length < 2}
                onClick={() => step(1)}
                aria-label="Next image"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>
    </>
  );
}
