import { createFileRoute } from "@tanstack/react-router";
import { cmsQuery } from "@/lib/cms.functions";
import { JournalIndex } from "@/components/site/Journal";
import { journalSearch, journalOrigin, journalSettings } from "@/lib/journal";
export const Route = createFileRoute("/blog/")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s["q"] === "string" ? s["q"].slice(0, 100) : "",
    category: typeof s["category"] === "string" ? s["category"].slice(0, 100) : "",
    page: Math.max(1, Math.min(10000, Math.floor(Number(s["page"]) || 1))),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const c = await context.queryClient.ensureQueryData(cmsQuery);
    const results = journalSearch(c.pages, deps.q, deps.category);
    const page = Math.min(deps.page, Math.max(1, Math.ceil(results.length / 12)));
    const settings = journalSettings(c.pages);
    const canonical = journalOrigin(c.seo.canonical) + "/blog" + (page > 1 ? "?page=" + page : "");
    return {
      results,
      page,
      settings,
      canonical,
      noindex: c.seo.noindex || !!deps.q || !!deps.category || !results.length,
      allCategories: [
        ...new Set(
          journalSearch(c.pages, "", "")
            .map((p) => p.journal?.category ?? "")
            .filter(Boolean),
        ),
      ],
      search: deps,
    };
  },
  head: ({ loaderData: d }) => ({
    meta: [
      { title: "Aarvana Journal | Villa Living & Dehradun Perspectives" },
      {
        name: "description",
        content:
          d?.settings.introduction || "Explore villa living, nature, architecture and Dehradun.",
      },
      { property: "og:title", content: "Aarvana Journal" },
      { property: "og:description", content: d?.settings.introduction || "" },
      ...(d?.noindex ? [{ name: "robots", content: "noindex, follow" }] : []),
    ],
    links: d ? [{ rel: "canonical", href: d.canonical }] : [],
  }),
  component: () => <JournalIndex {...Route.useLoaderData()} />,
});
