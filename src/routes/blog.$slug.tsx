import { createFileRoute, notFound } from "@tanstack/react-router";
import { cmsQuery } from "@/lib/cms.functions";
import { JournalArticle } from "@/components/site/Journal";
import { publishedJournal, journalUrl, journalOrigin, journalCover } from "@/lib/journal";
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
    const origin = journalOrigin(c.seo.canonical);
    return {
      article,
      related,
      canonical: origin + journalUrl(article.slug),
      noindex: c.seo.noindex,
    };
  },
  head: ({ loaderData: d }) => {
    if (!d) return {};
    const p = d.article,
      title = p.seoTitle || p.title + " | Aarvana Journal",
      description = p.seoDescription || p.description,
      image = journalCover(p);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: d.canonical },
        { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
        ...(image ? [{ property: "og:image", content: new URL(image, d.canonical).href }] : []),
        ...(d.noindex ? [{ name: "robots", content: "noindex, follow" }] : []),
      ],
      links: [{ rel: "canonical", href: d.canonical }],
    };
  },
  component: () => <JournalArticle {...Route.useLoaderData()} />,
});
