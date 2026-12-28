import { createFileRoute, notFound } from "@tanstack/react-router";
import { cmsQuery } from "@/lib/cms.functions";
import { useCms } from "@/hooks/use-cms";
import { CmsBlocks } from "@/components/site/CmsBlocks";
import { isLegalPage, LegalDocument } from "@/components/site/LegalDocument";
export const Route = createFileRoute("/pages/$slug")({
  loader: async ({ context, params }) => {
    const c = await context.queryClient.ensureQueryData(cmsQuery);
    const page = c.pages.find((p) => p.published && p.slug === params.slug);
    if (!page) throw notFound();
    return { page };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.page.seoTitle || loaderData?.page.title || "Aarvana Estates" },
      {
        name: "description",
        content: loaderData?.page.seoDescription || loaderData?.page.description || "",
      },
    ],
  }),
  component: PageComponent,
});
function PageComponent() {
  const { slug } = Route.useParams();
  const page = useCms().pages.find((p) => p.published && p.slug === slug);
  if (!page) return <div className="container-site py-32">Page unavailable.</div>;
  if (isLegalPage(page.slug)) return <LegalDocument page={page} />;
  return (
    <>
      <section className="bg-primary text-primary-foreground section-y">
        <div className="container-site">
          <h1 className="text-6xl text-primary-foreground">{page.title}</h1>
          <p className="mt-6">{page.description}</p>
        </div>
      </section>
      <CmsBlocks blocks={page.blocks} />
    </>
  );
}
