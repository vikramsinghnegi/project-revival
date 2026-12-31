import { InfrastructureTimeline } from "@/components/site/InfrastructureTimeline";
import { infrastructureSettings } from "@/lib/home-growth";
import { isJournal } from "@/lib/journal";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { cmsQuery } from "@/lib/cms.functions";
import { getRegionalSettings, regionalHero, regionalPageSlug, hasRegionalContent } from "@/lib/home-growth";
import { RegionalDevelopments } from "@/components/site/RegionalDevelopments";
import { PageHero } from "@/components/site/Section";
import { IMAGES } from "@/lib/images";
import { CmsBlocks } from "@/components/site/CmsBlocks";
import { isLegalPage, LegalDocument } from "@/components/site/LegalDocument";
export const Route = createFileRoute("/pages/$slug")({
  loader: async ({ context, params }) => {
    const c = await context.queryClient.fetchQuery(cmsQuery);
    const page = c.pages.find((p) => !isJournal(p) && p.published && p.slug === params.slug);
    const regional = getRegionalSettings(c.homeBlocks);
    if (!page && params.slug === regionalPageSlug(c.pages) && hasRegionalContent(regional))
      return { regional, page: null };
    if (!page) throw notFound();
    return { page, regional: null };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title:
          loaderData?.page?.seoTitle ||
          loaderData?.page?.title ||
          loaderData?.regional?.title ||
          "Aarvana Estates",
      },
      {
        name: "description",
        content:
          loaderData?.page?.seoDescription ||
          loaderData?.page?.description ||
          loaderData?.regional?.text ||
          "",
      },
    ],
  }),
  component: PageComponent,
});
function PageComponent() {
  const { slug } = Route.useParams();
  // Use the same published snapshot that passed the loader and produced the SEO tags.
  const { page, regional } = Route.useLoaderData();
  if (regional) {
    const hero = regionalHero(regional);
    return (
      <>
        <PageHero
          eyebrow="Regional Developments & Connectivity"
          title={regional.title}
          intro={regional.text}
          scrollLabel="Growth & Connectivity"
          independentImage
          background={hero}
          image={{
            src: hero.desktop || IMAGES.entranceRoad.src,
            srcSm: hero.desktop || IMAGES.entranceRoad.srcSm,
            alt: hero.alt || (hero.desktop ? "" : IMAGES.entranceRoad.alt),
          }}
        />
        <InfrastructureTimeline settings={infrastructureSettings(regional)} />
        <RegionalDevelopments settings={regional} slug={slug} full />
      </>
    );
  }
  if (!page) throw notFound();
  if (isLegalPage(page.slug)) return <LegalDocument page={page} />;
  return (
    <>
      <section className="aarvana-cover bg-primary text-primary-foreground">
        <div className="container-site aarvana-page-hero-content">
          <h1 className="aarvana-page-hero-title max-w-4xl text-primary-foreground">
            {page.title}
          </h1>
          <p className="mt-6 max-w-2xl text-base text-primary-foreground/85 md:text-lg">
            {page.description}
          </p>
        </div>
      </section>
      <CmsBlocks blocks={page.blocks} />
    </>
  );
}
