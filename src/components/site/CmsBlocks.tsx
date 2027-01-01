import { Fragment, type ReactNode } from "react";
import { ProgressiveImage } from "./ProgressiveImage";
import { ProjectWorkspaceTabs } from "./ProjectWorkspaceTabs";
import { MasonryGallery } from "./MasonryGallery";
import { useCms, usePhoto } from "@/hooks/use-cms";
import { safeImage, safeLink, type Block } from "@/lib/cms";
import { Reveal } from "./Reveal";
import { btn } from "./styles";
export function orderedSections(
  order: string[],
  hidden: string[],
  sections: Record<string, ReactNode>,
) {
  return [...new Set([...order, ...Object.keys(sections)])]
    .filter((k) => !hidden.includes(k) && Object.hasOwn(sections, k))
    .map((k) => <Fragment key={k}>{sections[k]}</Fragment>);
}
export function CmsBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks
        .filter((b) => b.visible)
        .map((b) => (
          <section key={b.id} className="section-y">
            <div
              className={
                safeImage(b.image)
                  ? "container-site grid gap-12 md:grid-cols-2 md:items-center"
                  : "container-site mx-auto grid w-full max-w-[860px] gap-8"
              }
            >
              <Reveal>
                <h2 className="text-4xl sm:text-5xl">{b.title}</h2>
                <p className="mt-6 whitespace-pre-wrap text-lg text-muted-foreground">{b.text}</p>
                {safeLink(b.link) && b.button && (
                  <a className={btn.primary + " mt-8"} href={safeLink(b.link)}>
                    {b.button}
                  </a>
                )}
              </Reveal>
              {safeImage(b.image) && (
                <Reveal>
                  <figure>
                    <ProgressiveImage
                      src={safeImage(b.image)}
                      loading="lazy"
                      alt={b.imageAlt?.trim() || b.title}
                      decoding="async" width={1200} height={800}
                      className="h-auto w-full rounded-xl object-cover"
                    />
                    <figcaption className="mt-2 text-xs text-muted-foreground">
                      Conceptual rendering / illustrative visual
                    </figcaption>
                  </figure>
                </Reveal>
              )}
            </div>
          </section>
        ))}
    </>
  );
}
export function ProjectDetailsWorkspace({ slug }: { slug: string }) {
  const c = useCms();
  const extra = c.projects[slug];
  const resolve = usePhoto();
  if (!extra?.workspace) return null;
  const existing = [
    ...(slug === "dharkot-ridge" ? [] : c.gallery.filter((g) => g.project === slug)),
    ...(extra.gallery ?? []),
  ]
    .filter((g) => g.visible && safeImage(g.src))
    .map((g) =>
      resolve({ ...g, src: safeImage(g.src), srcSm: safeImage(g.srcSm) || safeImage(g.src) }),
    );
  const gallery = [...new Map(existing.map((g) => [g.id, g])).values()];
  return <ProjectWorkspaceTabs slug={slug} extra={extra} gallery={gallery} brand={c.brand} />;
}
export function ProjectContent({ slug }: { slug: string }) {
  const c = useCms(),
    p = c.projects[slug];
  const resolve = usePhoto();
  const imgs = c.gallery
    .filter((g) => g.visible && g.project === slug && safeImage(g.src))
    .map((g) =>
      resolve({ ...g, src: safeImage(g.src), srcSm: safeImage(g.srcSm) || safeImage(g.src) }),
    );
  return (
    <>
      <CmsBlocks blocks={p?.sections ?? []} />
      {p && !p.workspace && (p.video || p.brochure || p.map || p.logo) && (
        <section className="section-y bg-secondary">
          <div className="container-site grid gap-5">
            {safeImage(p.logo) && (
              <img src={safeImage(p.logo)} alt="Project logo" className="max-w-44" />
            )}
            {safeImage(p.video) && (
              <video
                controls
                src={safeImage(p.video)}
                preload="metadata"
                className="w-full max-w-4xl"
              />
            )}
            <div className="flex gap-4 flex-wrap">
              {safeLink(p.brochure) && (
                <a className={btn.primary} href={p.brochure} target="_blank" rel="noreferrer">
                  Download brochure
                </a>
              )}
              {safeLink(p.map) && (
                <a className={btn.outline} href={p.map} target="_blank" rel="noreferrer">
                  View location
                </a>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{p.disclaimer}</p>
          </div>
        </section>
      )}
      {!p?.workspace && slug !== "dharkot-ridge" && imgs.length > 0 && (
        <section className="section-y">
          <div className="container-site">
            <h2 className="text-4xl">Project gallery</h2>
            <MasonryGallery images={imgs} disclosureSettings={c.brand} />
          </div>
        </section>
      )}
    </>
  );
}
