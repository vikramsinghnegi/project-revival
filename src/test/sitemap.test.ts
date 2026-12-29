import { expect, it, vi } from "vitest";
import { initialCms, type Cms, type Page } from "@/lib/cms";
import { getRegionalSettings, newDevelopment, replaceGrowthBlock } from "@/lib/home-growth";
import { newJournalArticle } from "@/lib/journal";
import server from "@/server";

const data = vi.hoisted(() => ({ cms: {} as Cms, projects: [] as { slug: string }[] }));
vi.mock("@/lib/cms.server", () => ({ readCms: async () => data.cms }));
vi.mock("@/lib/projects.server", () => ({ readProjects: async () => data.projects }));
vi.mock("@/lib/error-capture", () => ({ consumeLastCapturedError: vi.fn() }));

const page: Page = {
  slug: "new-page",
  title: "New page",
  description: "",
  navigation: false,
  blocks: [],
  published: true,
  seoTitle: "",
  seoDescription: "",
};
async function sitemap(cms: Cms, slugs: string[] = []) {
  data.cms = cms;
  data.projects = slugs.map((slug) => ({ slug }));
  const res = await server.fetch(new Request("https://example.org/sitemap.xml"), {}, {});
  expect(res.status).toBe(200);
  expect(res.headers.get("cache-control")).toBe("no-store");
  const doc = new DOMParser().parseFromString(await res.text(), "application/xml");
  expect(doc.documentElement.localName).toBe("urlset");
  const urls = Array.from(
    doc.querySelectorAll("loc"),
    (node) => new URL(node.textContent!).pathname,
  );
  expect(new Set(urls).size).toBe(urls.length);
  return urls;
}
const item = {
  ...newDevelopment(),
  visible: true,
  featured: false,
  title: "Airport",
  location: "Dehradun",
  summary: "Airport update",
  source: "https://example.org/source",
};
function regional(visible = true, developments = [item]): Cms {
  return {
    ...initialCms,
    pages: [],
    homeBlocks: replaceGrowthBlock([], {
      ...getRegionalSettings([]),
      navigation: false,
      visible,
      developments,
    }),
  };
}
it("adds the regional route only while public, even with the menu and homepage card off", async () => {
  const path = "/pages/regional-developments";
  expect(await sitemap(regional())).toContain(path);
  for (const cms of [
    regional(false),
    regional(true, []),
    regional(true, [{ ...item, visible: false }]),
    regional(true, [{ ...item, source: "" }]),
  ]) {
    expect(await sitemap(cms)).not.toContain(path);
  }
});
it("uses the public regional fallback slug if an ordinary page occupies the default slug", async () => {
  const urls = await sitemap({
    ...regional(),
    pages: [{ ...page, slug: "regional-developments" }],
  });
  expect(urls).toContain("/pages/regional-developments");
  expect(urls).toContain("/pages/aarvana-regional-developments");
});
it("reflects publication changes on the next request and removes duplicate URLs", async () => {
  const article = {
    ...newJournalArticle("hill-life", "Lifestyle"),
    title: "Hill life",
    published: true,
  };
  const cms = {
    ...initialCms,
    pages: [page, page, article],
    dharkot: { ...initialCms.dharkot, visible: true },
  };
  const urls = await sitemap(cms, ["villa", "villa", "dharkot-ridge"]);
  expect(urls).toEqual(
    expect.arrayContaining([
      "/pages/new-page",
      "/blog",
      "/blog/hill-life",
      "/projects/villa",
      "/projects/dharkot-ridge",
    ]),
  );
  expect(urls).not.toContain("/pages/hill-life");
  const hidden = await sitemap(
    {
      ...cms,
      pages: cms.pages.map((p) => ({ ...p, published: false })),
      dharkot: { ...cms.dharkot, visible: false },
    },
    ["dharkot-ridge"],
  );
  for (const url of [
    "/pages/new-page",
    "/blog",
    "/blog/hill-life",
    "/projects/villa",
    "/projects/dharkot-ridge",
  ])
    expect(hidden).not.toContain(url);
});
it("respects global noindex", async () => {
  expect(
    await sitemap({ ...regional(), seo: { ...initialCms.seo, noindex: true } }, ["villa"]),
  ).toEqual([]);
});
