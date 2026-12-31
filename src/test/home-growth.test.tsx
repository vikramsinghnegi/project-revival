import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initialCms, invalidCmsImages, newProjectExtra, mergeCms, type Block } from "@/lib/cms";
import { defaultHomeFaq, getHomeFaq, regularHomeBlocks } from "@/lib/home-faq";
import {
  getUpcomingSettings,
  getRegionalSettings,
  replaceGrowthBlock,
  replaceRegularHomeBlocks,
  withHomeGrowthOrder,
  splitHomeProjects,
  regionalPageSlug,
  visibleDevelopments,
  validateGrowth,
  newDevelopment,
} from "@/lib/home-growth";
import { FALLBACK_PROJECTS } from "@/lib/projects";
import { HomeBlocks } from "@/components/admin/CmsDashboard";
import { RegionalDevelopments } from "@/components/site/RegionalDevelopments";

const { saveCms } = vi.hoisted(() => ({ saveCms: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/cms-admin", () => ({
  db: {},
  ensure: vi.fn(),
  readAdminCms: vi.fn(),
  saveCms,
  uploadMedia: vi.fn(),
  registerMedia: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    children,
    params,
    hash,
    ...props
  }: {
    children: React.ReactNode;
    params?: { slug: string };
    hash?: string;
    className?: string;
    to?: string;
  }) => (
    <a className={props.className} href={"/pages/" + params?.slug + (hash ? "#" + hash : "")}>
      {children}
    </a>
  ),
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});
const extra: Block = {
  id: "extra",
  title: "Existing section",
  text: "Keep original content.",
  link: "",
  button: "",
  image: "",
  visible: true,
};
const published = (id: string, featured = true) => ({
  ...newDevelopment(),
  id,
  title: "Development " + id,
  location: "Dehradun",
  summary: "Confirmed development information.",
  source: "https://example.com/reference",
  visible: true,
  featured,
});

describe("home growth sections", () => {
  it("inserts new sections without altering saved order and retains all original blocks", () => {
    expect(withHomeGrowthOrder(["hero", "projects", "connectivity", "faq", "enquire"])).toEqual([
      "hero",
      "projects",
      "upcoming",
      "connectivity",
      "regional",
      "faq",
      "enquire",
    ]);
    expect(
      withHomeGrowthOrder(["regional", "hero", "projects", "upcoming", "connectivity"]),
    ).toEqual(["regional", "hero", "projects", "upcoming", "connectivity"]);
    const region = { ...getRegionalSettings([]), developments: [published("one")] };
    const faq = defaultHomeFaq();
    const blocks = replaceGrowthBlock([extra, faq], region);
    const edited = replaceRegularHomeBlocks(blocks, [{ ...extra, title: "Edited" }]);
    expect(getRegionalSettings(edited)).toEqual(region);
    expect(getHomeFaq(edited)).toEqual(faq);
    expect(regularHomeBlocks(edited)[0]?.title).toBe("Edited");
  });
  it("uses one existing project record per card and honors hidden projects", () => {
    const [base] = FALLBACK_PROJECTS;
    const projects = [base!, { ...base!, slug: "other" }, { ...base!, slug: "hidden" }];
    const result = splitHomeProjects(projects, {
      other: { ...newProjectExtra(), homePlacement: "featured" },
      hidden: { ...newProjectExtra(), featured: false },
    });
    expect(result.upcoming.map((p) => p.slug)).toEqual([base!.slug]);
    expect(result.featured.map((p) => p.slug)).toEqual(["other"]);
  });
  it("keeps hidden and unreferenced regional entries out and respects the homepage limit", () => {
    const region = {
      ...getRegionalSettings([]),
      homeLimit: 1,
      developments: [
        published("one"),
        published("two"),
        published("page-only", false),
        { ...published("hidden"), visible: false },
        { ...published("invalid"), source: "javascript:alert(1)" },
      ],
    };
    expect(visibleDevelopments(region, true).map((d) => d.id)).toEqual(["one"]);
    expect(visibleDevelopments(region).map((d) => d.id)).toEqual(["one", "two", "page-only"]);
    expect(validateGrowth(getUpcomingSettings([]), region)).toContain("HTTPS");
    const image = {
      ...region,
      developments: [{ ...published("one"), image: "http://invalid.example/pic" }],
    };
    expect(invalidCmsImages("homeBlocks", [image])).toBe(true);
    expect(mergeCms([{ key: "homeBlocks", data: [extra, region] }]).homeBlocks).toEqual([
      extra,
      region,
    ]);
  });
  it("renders only published featured cards on homepage and all published on detail page", () => {
    const settings = {
      ...getRegionalSettings([]),
      developments: [
        published("one"),
        published("two", false),
        { ...published("hidden"), visible: false },
      ],
    };
    const { rerender } = render(
      <RegionalDevelopments settings={settings} slug="regional-developments" />,
    );
    expect(screen.getByText("Development one")).toBeInTheDocument();
    expect(screen.queryByText("Development two")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Read more" })).toHaveAttribute(
      "href",
      "/pages/regional-developments#development-one",
    );
    rerender(<RegionalDevelopments settings={settings} slug="regional-developments" full />);
    expect(screen.getByRole("heading", { level: 2, name: "Development two" })).toBeInTheDocument();
    expect(screen.queryByText("Development hidden")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Official / reference source" })).toHaveLength(2);
    expect(
      regionalPageSlug([
        {
          slug: "regional-developments",
          title: "existing",
          description: "",
          published: true,
          navigation: false,
          blocks: [],
          seoTitle: "",
          seoDescription: "",
        },
      ]),
    ).toBe("aarvana-regional-developments");
  });
  it("keeps long descriptions in compact expandable cards and reveals a linked development", () => {
    const settings = {
      ...getRegionalSettings([]),
      developments: [
        { ...published("one"), description: "Full description of the first development." },
        { ...published("two"), description: "Full description of the second development." },
      ],
    };
    const originalUrl = window.location.href;
    try {
      const { container } = render(
        <RegionalDevelopments settings={settings} slug="regional-developments" full />,
      );
      const first = container.querySelector<HTMLDetailsElement>("#development-one details")!;
      const second = container.querySelector<HTMLDetailsElement>("#development-two details")!;
      expect(first.open).toBe(false);
      expect(second.open).toBe(false);
      expect(first.textContent).toContain(settings.developments[0]!.description);
      expect(second.textContent).toContain(settings.developments[1]!.description);
      expect(screen.getAllByRole("link", { name: "Official / reference source" })).toHaveLength(2);
      window.history.replaceState(null, "", "#development-two");
      fireEvent(window, new Event("hashchange"));
      expect(first.open).toBe(false);
      expect(second.open).toBe(true);
      expect(
        container.querySelector(".aarvana-region-page .aarvana-development-grid-full"),
      ).not.toBeNull();
    } finally {
      window.history.replaceState(null, "", originalUrl);
    }
  });
  it("creates, edits, reorders, duplicates, deletes, saves draft and publishes through authorized homeBlocks", async () => {
    const refresh = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(
      <HomeBlocks
        mode="growth"
        source={{ ...initialCms, homeBlocks: [extra, defaultHomeFaq()] }}
        refresh={refresh}
      />,
    );
    const panel = within(
      screen.getByRole("heading", { name: "Regional Developments" }).closest("section")!,
    );
    const settings = panel.getByText("Section settings").closest("details")!;
    expect(settings.open).toBe(false);
    const banner = panel.getByLabelText("Growth desktop banner");
    fireEvent.change(banner, { target: { value: "/reset.jpg" } });
    fireEvent.click(panel.getByRole("button", { name: "Reset hero to default" }));
    expect(banner).toHaveValue("");
    fireEvent.change(banner, { target: { value: "/desktop.jpg" } });
    fireEvent.change(panel.getByLabelText("Growth mobile banner"), { target: { value: "/mobile.webp" } });
    fireEvent.click(panel.getByRole("button", { name: "Add development" }));
    expect(panel.getByLabelText("Development image").closest(".aa-growth-media")).toHaveClass(
      "aa-wide",
    );
    expect(
      panel.getByLabelText("Official / reference HTTPS URL *").closest(".aa-growth-media"),
    ).toBeNull();
    fireEvent.change(panel.getByLabelText("Development name *"), {
      target: { value: "Test development" },
    });
    fireEvent.change(panel.getByLabelText("Location *"), { target: { value: "Dehradun" } });
    fireEvent.change(panel.getByLabelText("Short summary * (max. 300 characters)"), {
      target: { value: "A development update." },
    });
    fireEvent.click(panel.getByLabelText("Visible on website"));
    fireEvent.click(panel.getByRole("button", { name: "Publish changes" }));
    expect(saveCms).not.toHaveBeenCalled();
    fireEvent.change(panel.getByLabelText("Official / reference HTTPS URL *"), {
      target: { value: "https://example.com/reference" },
    });
    fireEvent.click(panel.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalledTimes(1));
    expect(saveCms.mock.calls[0]![0]).toBe("homeBlocks");
    expect(saveCms.mock.calls[0]![2]).toBe(false);
    await waitFor(() =>
      expect(panel.getByRole("button", { name: "Publish changes" })).toBeEnabled(),
    );
    fireEvent.click(panel.getByRole("button", { name: "Duplicate Test development" }));
    const rows = panel.getAllByRole("button", { name: "Delete Test development" });
    expect(rows).toHaveLength(2);
    fireEvent.click(panel.getAllByRole("button", { name: "Move up Test development" })[1]!);
    fireEvent.click(panel.getAllByRole("button", { name: "Delete Test development" })[0]!);
    fireEvent.click(panel.getByRole("button", { name: "Publish changes" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalledTimes(2));
    const saved = saveCms.mock.calls[1]![1];
    expect(saveCms.mock.calls[1]![2]).toBe(true);
    expect(getRegionalSettings(saved).regionalHero).toEqual({ desktop: "/desktop.jpg", mobile: "/mobile.webp" });
    expect(getRegionalSettings(saved).developments).toHaveLength(1);
    expect(getRegionalSettings(saved).developments[0]?.visible).toBe(true);
    expect(regularHomeBlocks(saved)).toEqual([extra]);
    expect(getHomeFaq(saved)).toEqual(defaultHomeFaq());
  });
});
