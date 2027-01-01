import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { initialCms, type Cms } from "@/lib/cms";
import { newJournalArticle } from "@/lib/journal";
import {
  catalogue,
  checkSeo,
  metadata,
  pageEntry,
  relatedLinks,
  resolveSeo,
  seoHead,
} from "@/lib/seo";
import { SeoDashboard } from "@/components/admin/CmsDashboard";
import server from "@/server";
const { saveCms, data } = vi.hoisted(() => ({
  saveCms: vi.fn().mockResolvedValue(undefined),
  data: { cms: {} as Cms },
}));
vi.mock("@/lib/cms-admin", () => ({
  db: {},
  ensure: vi.fn(),
  readAdminCms: vi.fn(),
  saveCms,
  uploadMedia: vi.fn(),
  registerMedia: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/lib/cms.server", () => ({ readCms: async () => data.cms }));
vi.mock("@/lib/projects.server", () => ({ readProjects: async () => [] }));
vi.mock("@/lib/error-capture", () => ({ consumeLastCapturedError: vi.fn() }));
afterEach(cleanup);
const post = {
  ...newJournalArticle("dharkot-life", "Lifestyle"),
  title: "Dharkot life",
  description: "A hillside garden",
  published: true,
};
const cms = {
  ...initialCms,
  seo: { ...initialCms.seo, canonical: "https://example.org" },
  dharkot: { ...initialCms.dharkot, visible: true },
  pages: [post],
};
const get = (path: string) =>
  server.fetch(new Request("https://preview.example.org" + path), {}, {});
it("lists only the published CMS privacy policy", async () => {
  const privacy = { ...post, slug: "privacy", title: "Privacy Policy" };
  delete privacy.journal;
  data.cms = { ...cms, pages: [privacy] };
  const xml = await (await get("/sitemap.xml")).text();
  expect(xml).toContain("<loc>https://example.org/pages/privacy</loc>");
  expect(xml).not.toContain("<loc>https://example.org/privacy</loc>");
});
it("uses one origin for robots, images and only published canonical sitemap locations", async () => {
  data.cms = {
    ...cms,
    hero: { ...cms.hero, image: "/hero.jpg?w=800&h=400" },
    seo: {
      ...cms.seo,
      rules: {
        "/about": { noindex: true },
        "/gallery": { exclude: true },
        "/contact": { canonicalPath: "/" },
      },
    },
  };
  expect(await (await get("/robots.txt")).text()).toContain(
    "Sitemap: https://example.org/sitemap.xml",
  );
  const xml = await (await get("/sitemap.xml")).text();
  expect(xml).toContain("https://example.org/blog/dharkot-life");
  expect(xml).toContain("<image:loc>https://example.org/hero.jpg?w=800&amp;h=400</image:loc>");
  expect(xml).not.toMatch(/\/(about|gallery|contact)<\/loc>/);
  data.cms = { ...cms, pages: [{ ...post, published: false }] };
  expect(await (await get("/sitemap.xml")).text()).not.toContain("/blog/dharkot-life");
});
it("uses suggestions, manual fields and overrides in order", () => {
  expect(pageEntry(post).description).toBe(post.description);
  const row = pageEntry({ ...post, seoTitle: "Custom title" });
  expect(row.title).toBe("Custom title");
  const result = resolveSeo({ ...cms.seo, rules: { [row.path]: { title: "Override" } } }, row);
  expect(result.title).toBe("Override");
  expect(result.canonical).toBe("https://example.org/blog/dharkot-life");
});
it("escapes organization data and renders canonical links", () => {
  const result = metadata(
    { ...cms, brand: { ...cms.brand, name: "</script>" } },
    catalogue(cms, [])[0]!,
  );
  expect(result.json).not.toContain("</script>");
  expect(JSON.parse(result.json)["@graph"][0]["@type"]).toBe("Organization");
  expect(seoHead(result).links).toEqual([{ rel: "canonical", href: "https://example.org/" }]);
});
it("links matching public pages both ways and respects opt-outs", () => {
  const project = "/projects/dharkot-ridge",
    article = "/blog/dharkot-life";
  expect(relatedLinks(cms, [], project).map((i) => i.path)).toContain(article);
  expect(relatedLinks(cms, [], article).map((i) => i.path)).toContain(project);
  expect(
    relatedLinks(
      { ...cms, seo: { ...cms.seo, rules: { [project]: { noindex: true } } } },
      [],
      article,
    ),
  ).toEqual([]);
});
it("rejects external redirects and canonical chains", () => {
  expect(
    checkSeo(
      {
        ...cms.seo,
        redirects: [{ from: "/pages/retired", to: "//outside" }],
        rules: { "/gallery": { canonicalPath: "/about" }, "/about": { canonicalPath: "/" } },
      },
      catalogue(cms, []),
    ),
  ).toHaveLength(2);
});
it("saves a per-page noindex draft without publishing", async () => {
  render(
    <SeoDashboard projects={[]} source={cms} published={cms} refresh={async () => undefined} />,
  );
  fireEvent.click(screen.getByText(/\/about ·/));
  fireEvent.click(screen.getByLabelText("Noindex this page"));
  fireEvent.click(screen.getByText("Save draft"));
  await waitFor(() =>
    expect(saveCms).toHaveBeenCalledWith(
      "seo",
      expect.objectContaining({ rules: { "/about": { noindex: true } } }),
      false,
    ),
  );
});
