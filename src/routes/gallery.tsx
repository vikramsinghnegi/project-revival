import { imageSrcSet, imageUrl } from "@/lib/image-url";
import { useCms, usePhoto } from "@/hooks/use-cms";
import { CmsText } from "@/components/site/CmsText";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { Eyebrow } from "@/components/site/Section";
import { GALLERY_THEMES, type GalleryTheme } from "@/lib/images";
import { ARTIST_LABEL } from "@/lib/site";
import { cn } from "@/lib/utils";
import * as DialogPrimitive from "@radix-ui/react-dialog";

export const Route = createFileRoute("/gallery")({
  validateSearch: (search: Record<string, unknown>): { theme?: GalleryTheme } => {
    const theme = GALLERY_THEMES.find((t) => t === search["theme"]);
    return theme ? { theme } : {};
  },
  head: () => ({
    meta: [
      { title: "Gallery — Aarvana Estates" },
      {
        name: "description",
        content:
          "A curated gallery of Dharkot Ridge architectural visualisations: closer to nature, refined living and peaceful surroundings.",
      },
      { property: "og:title", content: "Gallery — Aarvana Estates" },
      {
        property: "og:description",
        content: "Curated architectural visualisations of Dharkot Ridge, Dehradun.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Gallery,
});

const chip =
  "eyebrow border px-5 py-3 transition-colors data-[active=true]:border-primary data-[active=true]:bg-primary data-[active=true]:text-primary-foreground border-border text-foreground/80 hover:border-primary hover:text-primary";

function Gallery() {
  const { theme } = Route.useSearch();
  const resolve = usePhoto();
  const gallery = useCms()
    .gallery.filter((g) => g.visible && imageUrl(g.src))
    .map((g) =>
      resolve({ ...g, src: imageUrl(g.src), srcSm: imageUrl(g.srcSm) || imageUrl(g.src) }),
    );
  const items = theme ? gallery.filter((g) => g.theme === theme) : gallery;
  const [open, setOpen] = useState<number | null>(null);
  const current = open === null ? undefined : items[open];

  const step = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  return (
    <>
      <section className="bg-primary">
        <div className="container-site fade-up pb-14 pt-20 md:pb-20 md:pt-28">
          <Eyebrow light>
            <CmsText id="gallery.0" fallback={"Gallery"} />
          </Eyebrow>
          <h1 className="mt-6 max-w-4xl text-5xl text-primary-foreground sm:text-6xl lg:text-7xl">
            <CmsText id="gallery.1" fallback={"A closer look at"} />{" "}
            <span className="italic text-gold">
              <CmsText id="gallery.2" fallback={"Dharkot Ridge."} />
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-primary-foreground/85 md:text-lg">
            <CmsText
              id="gallery.3"
              fallback={"Architectural visualisations of the proposed development."}
            />{" "}
            {ARTIST_LABEL}.
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-site">
          <div className="flex flex-wrap gap-3" role="group" aria-label="Filter gallery by theme">
            <Link
              to="/gallery"
              search={{}}
              resetScroll={false}
              data-active={!theme}
              className={chip}
            >
              <CmsText id="gallery.4" fallback={"All"} />
            </Link>
            {GALLERY_THEMES.map((t) => (
              <Link
                key={t}
                to="/gallery"
                search={{ theme: t }}
                resetScroll={false}
                data-active={theme === t}
                className={chip}
              >
                {t}
              </Link>
            ))}
          </div>

          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((img, i) => (
              <li key={img.src} className={cn(i % 7 === 0 && "sm:col-span-2")}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="group relative block w-full cursor-pointer overflow-hidden bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  aria-label={`View larger: ${img.title}`}
                >
                  <img
                    src={img.src}
                    srcSet={imageSrcSet(img.src, img.srcSm)}
                    sizes={
                      i % 7 === 0
                        ? "(min-width: 1024px) 66vw, 100vw"
                        : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    }
                    alt={img.alt}
                    width={1672}
                    height={941}
                    loading={i < 3 ? "eager" : "lazy"}
                    className={cn(
                      "w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105 motion-reduce:transition-none",
                      i % 7 === 0 ? "aspect-[16/9] sm:aspect-[2/1] lg:h-full" : "aspect-[4/3]",
                    )}
                  />
                  <span
                    className="absolute inset-0 bg-linear-to-t from-forest-deep/80 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                    aria-hidden="true"
                  />
                  <span className="absolute inset-x-0 bottom-0 translate-y-3 p-5 text-left opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    <span className="eyebrow block text-gold">{img.theme}</span>
                    <span className="mt-1 block font-serif text-2xl text-primary-foreground">
                      {img.title}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-muted-foreground">
            <CmsText
              id="gallery.5"
              fallback={
                "All images are artist impressions of a proposed development and do not depict completed properties."
              }
            />
          </p>
        </div>
      </section>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogPortal>
          <DialogOverlay className="bg-forest-deep/95" />
          <DialogPrimitive.Content
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 outline-hidden md:p-10"
            aria-describedby="lightbox-caption"
          >
            {current ? (
              <>
                <DialogTitle className="sr-only">{current.title}</DialogTitle>
                <img
                  src={current.src}
                  alt={current.alt}
                  width={1672}
                  height={941}
                  className="max-h-[78svh] w-auto max-w-full object-contain"
                />
                <DialogDescription
                  id="lightbox-caption"
                  className="mt-5 text-center text-sm text-primary-foreground/80"
                >
                  <span className="font-serif text-2xl text-primary-foreground">
                    {current.title}
                  </span>
                  <span className="mt-1 block text-xs uppercase tracking-[0.16em]">
                    {ARTIST_LABEL} — {(open ?? 0) + 1} / {items.length}
                  </span>
                </DialogDescription>
              </>
            ) : null}
            <DialogClose
              className="absolute right-4 top-4 inline-flex size-11 cursor-pointer rounded-full items-center justify-center border border-primary-foreground/30 text-primary-foreground transition-colors hover:bg-primary-foreground hover:text-primary"
              aria-label="Close"
            >
              <X className="size-5" aria-hidden="true" />
            </DialogClose>
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute left-3 top-1/2 inline-flex size-11 -translate-y-1/2 cursor-pointer rounded-full items-center justify-center border border-primary-foreground/30 text-primary-foreground transition-colors hover:bg-primary-foreground hover:text-primary md:left-6"
              aria-label="Previous image"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-3 top-1/2 inline-flex size-11 -translate-y-1/2 cursor-pointer rounded-full items-center justify-center border border-primary-foreground/30 text-primary-foreground transition-colors hover:bg-primary-foreground hover:text-primary md:right-6"
              aria-label="Next image"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>
    </>
  );
}
