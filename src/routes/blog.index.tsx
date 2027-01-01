import { metadata, seoHead, blogEntry } from "@/lib/seo";
import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { cmsQuery } from "@/lib/cms.functions";
import { JournalIndex } from "@/components/site/Journal";
import { journalSearch, journalSettings } from "@/lib/journal";
export const Route = createFileRoute("/blog/")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s["q"] === "string" ? s["q"].slice(0, 100) : "",
    category: typeof s["category"] === "string" ? s["category"].slice(0, 100) : "",
    page: Math.max(1, Math.min(10000, Math.floor(Number(s["page"]) || 1))),
  }),
  search: { middlewares: [stripSearchParams({ q: "", category: "", page: 1 })] },
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const c = await context.queryClient.ensureQueryData(cmsQuery);
    const results = journalSearch(c.pages, deps.q, deps.category);
    const page = Math.min(deps.page, Math.max(1, Math.ceil(results.length / 12)));
    const settings = journalSettings(c.pages);
    const seo = metadata(c,blogEntry(c),page,!!deps.q || !!deps.category || !results.length);
    return {
      results, page, settings, seo,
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
  head: ({loaderData})=>seoHead(loaderData?.seo),
  component: () => <JournalIndex {...Route.useLoaderData()} />,
});
