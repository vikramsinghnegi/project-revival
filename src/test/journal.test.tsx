import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initialCms, type Page } from "@/lib/cms";
import { starterJournal } from "@/lib/journal-starters";
import {
  isJournal,
  journalArticles,
  journalError,
  journalSearch,
  journalSettings,
  journalSlug,
  journalWords,
  publishedJournal,
} from "@/lib/journal";
import { JournalIndex, JournalArticle } from "@/components/site/Journal";
import { JournalManager } from "@/components/admin/JournalManager";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "@/routeTree.gen";
const { saveCms, readAdminCms } = vi.hoisted(() => ({
  saveCms: vi.fn().mockResolvedValue(undefined),
  readAdminCms: vi.fn(),
}));
vi.mock("@/lib/cms-admin", () => ({
  saveCms,
  readAdminCms,
  db: {},
  ensure: vi.fn(),
  uploadMedia: vi.fn(),
  registerMedia: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});
const ordinary: Page = {
  slug: "privacy",
  title: "Privacy",
  description: "Existing page",
  published: true,
  navigation: false,
  blocks: [],
  seoTitle: "Privacy",
  seoDescription: "Existing page",
};
describe("journal content and publication", () => {
  it("provides 100 distinct substantial starter drafts with unique summaries, valid images and ten topics", () => {
    const records = starterJournal(),
      articles = journalArticles(records);
    expect(articles).toHaveLength(100);
    expect(new Set(articles.map((p) => p.slug)).size).toBe(100);
    expect(new Set(articles.map((p) => p.description)).size).toBe(100);
    expect(new Set(articles.map((p) => p.journal?.category)).size).toBe(10);
    expect(
      articles.every(
        (p) => !p.published && !p.navigation && journalWords(p) >= 75 && p.blocks.length === 3,
      ),
    ).toBe(true);
    expect(publishedJournal(records)).toEqual([]);
    expect(journalError([ordinary, ...records])).toBe("");
    expect(journalSettings(records).footer).toBe(true);
    expect(journalSlug("Villa Living!")).toBe("villa-living");
  });
  it("keeps drafts and settings out of public results and filters by category or text", () => {
    const pages = starterJournal(),
      a = pages[1]!,
      b = pages[12]!;
    a.published = true;
    b.published = true;
    expect(publishedJournal([ordinary, ...pages])).toHaveLength(2);
    expect(journalSearch(pages, "", a.journal!.category!)).toEqual([a]);
    expect(journalSearch(pages, a.title, "")).toEqual([a]);
    a.journal!.image = "javascript:alert(1)";
    expect(journalError(pages)).toContain("image");
  });
  it("renders a premium index and paginated article links without leaking draft content", () => {
    const all = starterJournal();
    for (const p of all.slice(1, 15)) p.published = true;
    const results = publishedJournal(all);
    render(
      <JournalIndex
        results={results}
        page={1}
        settings={journalSettings(all)}
        allCategories={["Villa Living", "Location & Connectivity"]}
        search={{ q: "", category: "", page: 1 }}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Perspectives on Refined Living." }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Read article" })).toHaveLength(12);
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("href", "/blog?page=2");
  });
  it("renders article content, reference links and structured data", () => {
    const article = starterJournal()[31]!;
    render(
      <JournalArticle
        article={article}
        related={[]}
        canonical={"https://example.com/blog/" + article.slug}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: article.title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Enquire now" })).toHaveAttribute("href", "/contact");
    expect(screen.getByText("Further reading & official resources")).toBeInTheDocument();
    expect(document.querySelector('script[type="application/ld+json"]')?.textContent).toContain(
      "BlogPosting",
    );
  });
  it("matches journal list and article routes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/blog").at(-1)?.routeId).toBe("/blog/");
    expect(router.matchRoutes("/blog/test-article").at(-1)?.routeId).toBe("/blog/$slug");
  });
  it("saves default drafts plus added article without overwriting existing custom page", async () => {
    const source = { ...initialCms, pages: [ordinary] };
    readAdminCms.mockResolvedValue({ current: source });
    render(<JournalManager source={source} refresh={async () => undefined} />);
    expect(screen.getByText("Page 1 of 9 · 100 results")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add article" }));
    fireEvent.change(screen.getByLabelText("Article title"), {
      target: { value: "A new editorial" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalled());
    const args = saveCms.mock.calls[0]!;
    expect(args[0]).toBe("pages");
    expect(args[2]).toBe(false);
    const pages = args[1] as Page[];
    expect(pages.filter((p) => !isJournal(p))).toEqual([ordinary]);
    expect(journalArticles(pages)).toHaveLength(101);
    expect(journalArticles(pages).find((p) => p.title === "A new editorial")?.published).toBe(
      false,
    );
    expect(publishedJournal(pages)).toEqual([]);
  });
  it("publishes selected article and leaves other starter articles as drafts", async () => {
    const source = { ...initialCms, pages: [ordinary] };
    readAdminCms.mockResolvedValue({ current: source });
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<JournalManager source={source} refresh={async () => undefined} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "Select Why Independent Villa Living Appeals to Families",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mark selected for publish" }));
    fireEvent.click(screen.getByRole("button", { name: "Publish changes" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalled());
    const [key, pages, publish] = saveCms.mock.calls[0]!;
    expect(key).toBe("pages");
    expect(publish).toBe(true);
    expect(publishedJournal(pages as Page[])).toHaveLength(1);
    expect((pages as Page[]).find((p) => p.slug === "privacy")).toEqual(ordinary);
    expect(journalArticles(pages as Page[]).filter((p) => !p.published)).toHaveLength(99);
  });
  it("publishes every article in one step after Select all, across all pages and categories", async () => {
    const source = { ...initialCms, pages: [ordinary] };
    readAdminCms.mockResolvedValue({ current: source });
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<JournalManager source={source} refresh={async () => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: "Select all (100)" }));
    expect(screen.getByText("100 selected")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Publish selected now" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalled());
    const [key, pages, publish] = saveCms.mock.calls[0]!;
    expect(key).toBe("pages");
    expect(publish).toBe(true);
    expect(publishedJournal(pages as Page[])).toHaveLength(100);
    expect(journalArticles(pages as Page[]).every((p) => p.journal?.date)).toBe(true);
    expect((pages as Page[]).find((p) => p.slug === "privacy")).toEqual(ordinary);
  });
  it("selects only the chosen category with Select all and publishes just those", async () => {
    const source = { ...initialCms, pages: [ordinary] };
    readAdminCms.mockResolvedValue({ current: source });
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<JournalManager source={source} refresh={async () => undefined} />);
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "Villa Living" } });
    fireEvent.click(screen.getByRole("button", { name: "Select all (10)" }));
    fireEvent.click(screen.getByRole("button", { name: "Publish selected now" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalled());
    const pages = saveCms.mock.calls[0]![1] as Page[];
    expect(publishedJournal(pages)).toHaveLength(10);
    expect(publishedJournal(pages).every((p) => p.journal?.category === "Villa Living")).toBe(true);
  });
  it("publishes every ticked article when Publish changes is pressed straight after Select all", async () => {
    const source = { ...initialCms, pages: [ordinary] };
    readAdminCms.mockResolvedValue({ current: source });
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<JournalManager source={source} refresh={async () => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: "Select all (100)" }));
    fireEvent.click(screen.getByRole("button", { name: "Publish changes" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalled());
    const [, pages, publish] = saveCms.mock.calls[0]!;
    expect(publish).toBe(true);
    expect(publishedJournal(pages as Page[])).toHaveLength(100);
  });
});
