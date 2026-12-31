import { GalleryBackground } from "@/components/site/GalleryBackground";
import { imageUrl } from "@/lib/image-url";
import { useCms, usePhoto } from "@/hooks/use-cms";
import { CmsText } from "@/components/site/CmsText";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MasonryGallery } from "@/components/site/MasonryGallery";
import { Eyebrow } from "@/components/site/Section";
import { GALLERY_THEMES, type GalleryTheme } from "@/lib/images";
import { imageDisclosure } from "@/lib/image-disclosure";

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
  "eyebrow rounded-full border px-5 py-3 transition-colors data-[active=true]:border-primary data-[active=true]:bg-primary data-[active=true]:text-primary-foreground border-border text-foreground/80 hover:border-primary hover:text-primary";

function Gallery() {
  const { theme } = Route.useSearch();
  const resolve = usePhoto();
  const cms = useCms();
  const gallery = cms.gallery
    .filter((g) => g.visible && imageUrl(g.src))
    .map((g) =>
      resolve({ ...g, src: imageUrl(g.src), srcSm: imageUrl(g.srcSm) || imageUrl(g.src) }),
    );
  const items = theme ? gallery.filter((g) => g.theme === theme) : gallery;

  return (
    <>
      <section className="aarvana-cover aarvana-inner-hero relative isolate overflow-hidden bg-primary">
        <GalleryBackground photos={cms.photos} />
        <div className="container-site aarvana-page-hero-content relative fade-up">
          <Eyebrow light>
            <CmsText id="gallery.0" fallback={"Gallery"} />
          </Eyebrow>
          <h1 className="aarvana-page-hero-title mt-6 max-w-4xl text-primary-foreground">
            <CmsText id="gallery.1" fallback={"A closer look at"} />{" "}
            <span className="italic text-gold">
              <CmsText id="gallery.2" fallback={"Dharkot Ridge."} />
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base text-primary-foreground/85 md:text-lg">
            <CmsText
              id="gallery.3"
              fallback={"Architectural visualisations of the proposed development."}
            />{" "}
            {imageDisclosure(cms.brand)}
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

          <MasonryGallery key={theme ?? "all"} images={items} disclosureSettings={cms.brand} />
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
    </>
  );
}
