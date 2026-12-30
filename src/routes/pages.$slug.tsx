import { isJournal } from "@/lib/journal";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { cmsQuery } from "@/lib/cms.functions";
import { getRegionalSettings, regionalPageSlug, visibleDevelopments } from "@/lib/home-growth";
import { RegionalDevelopments } from "@/components/site/RegionalDevelopments";
import { CmsBlocks } from "@/components/site/CmsBlocks";
import { isLegalPage, LegalDocument } from "@/components/site/LegalDocument";
export const Route = createFileRoute("/pages/$slug")({
  loader: async ({ context, params }) => {
    const c = await context.queryClient.fetchQuery(cmsQuery);
    const page = c.pages.find((p) => !isJournal(p) && p.published && p.slug === params.slug);
    const regional = getRegionalSettings(c.homeBlocks);
    if (!page && params.slug === regionalPageSlug(c.pages) && visibleDevelopments(regional).length)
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
  if (regional) return <RegionalDevelopments settings={regional} slug={slug} full />;
  if (!page) throw notFound();
  if (isLegalPage(page.slug)) return <LegalDocument page={page} />;
  return (
    <>
      <section className="aarvana-cover bg-primary text-primary-foreground">
        <div className="container-site">
          <h1 className="text-6xl text-primary-foreground">{page.title}</h1>
          <p className="mt-6">{page.description}</p>
        </div>
      </section>
      <CmsBlocks blocks={page.blocks} />
    </>
  );
}
