import { metadata, seoHead, pageEntry } from "@/lib/seo";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { cmsQuery } from "@/lib/cms.functions";
import { JournalArticle } from "@/components/site/Journal";
import { publishedJournal } from "@/lib/journal";
export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ context, params }) => {
    const c = await context.queryClient.ensureQueryData(cmsQuery);
    const articles = publishedJournal(c.pages);
    const article = articles.find((p) => p.slug === params.slug);
    if (!article) throw notFound();
    const related = articles
      .filter((p) => p.slug !== article.slug)
      .sort(
        (a, b) =>
          Number(b.journal?.category === article.journal?.category) -
          Number(a.journal?.category === article.journal?.category),
      )
      .slice(0, 3);
    const seo = metadata(c,pageEntry(article));
    return {article,related,canonical:seo.canonical,seo};
  },
  head: ({loaderData})=>seoHead(loaderData?.seo),
  component: () => <JournalArticle {...Route.useLoaderData()} />,
});
