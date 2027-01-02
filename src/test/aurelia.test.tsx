import { expect, it, afterEach, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { assets, folder, pictures, listing, workspace, aureliaSlug, decode85 } from "@/lib/aurelia";
import { buildProjectRow } from "@/lib/projects";
import { initialCms, newProjectExtra, invalidCmsImages } from "@/lib/cms";
import { ProjectWorkspaceTabs } from "@/components/site/ProjectWorkspaceTabs";
import { ProjectExtras } from "@/components/admin/CmsDashboard";
vi.mock("@/lib/cms-admin", () => ({
  db: {},
  ensure: vi.fn(),
  readAdminCms: vi.fn(),
  saveCms: vi.fn(),
  uploadMedia: vi.fn(),
  registerMedia: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
afterEach(cleanup);
const media = [...pictures.map((p) => p[0] + ".jpg"), "aurelia.pdf"].map((name) => ({
  id: name,
  path: name,
  url: "https://example.org/" + name,
  name,
  type: name.endsWith(".pdf") ? "application/pdf" : "image/jpeg",
  bytes: 100,
  folder,
  created: "",
}));
const a = assets(media)!;
it("decodes ASCII85 and refuses incomplete libraries", () => {
  expect(new TextDecoder().decode(decode85(new TextEncoder().encode("87cURD_*#TDfTZ)+T~>")))).toBe(
    "Hello, world!",
  );
  expect(assets(media.slice(1))).toBeNull();
});
it("fills a valid listing while keeping visibility", () => {
  const result = buildProjectRow(
    listing(
      {
        name: "",
        location: "",
        description: "",
        summary: "",
        detailsText: "",
        highlightsText: "",
        imageUrl: "",
        statusLabel: "",
        isPublished: false,
      },
      a,
    ),
  );
  expect(result.ok).toBe(true);
  if (result.ok) {
    expect(result.row.location).toContain("Itharna Road");
    expect(result.row.is_published).toBe(false);
    expect(result.row.highlights).toHaveLength(6);
  }
});
it("renders the seven sections without duplicating imported entries", () => {
  const base = newProjectExtra();
  const extra = { ...base, ...workspace(base, a) };
  const repeat = workspace(extra, a);
  expect(repeat.workspace?.rows.gallery).toHaveLength(9);
  expect(repeat.workspace?.rows.amenities).toHaveLength(6);
  expect(repeat.workspace?.specs["pool"]).toBeUndefined();
  expect(invalidCmsImages("projects", { [aureliaSlug]: extra })).toBe(false);
  render(
    <ProjectWorkspaceTabs slug={aureliaSlug} extra={extra} gallery={[]} brand={initialCms.brand} />,
  );
  expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual([
    "Overview",
    "Specifications",
    "Amenities",
    "Gallery",
    "Location",
    "Brochure",
    "FAQs",
  ]);
  fireEvent.click(screen.getByRole("tab", { name: "Brochure" }));
  expect(
    screen
      .getByText(/View \/ download brochure/)
      .closest("a")
      ?.getAttribute("href"),
  ).toBe(a.brochure);
});
it("exposes the importer only for the existing Aurelia record", () => {
  render(
    <ProjectExtras
      source={{ ...initialCms, media }}
      refresh={async () => {}}
      projects={[{ slug: aureliaSlug, name: "Aurelia Villas" }]}
    />,
  );
  expect(screen.queryByText("Fill Aurelia tabs & SEO")).toBeNull();
  fireEvent.change(screen.getByLabelText(/Select project/), { target: { value: aureliaSlug } });
  fireEvent.click(screen.getByText("Fill Aurelia tabs & SEO"));
  expect(screen.getByDisplayValue(/Aurelia is a proposed hillside/)).toBeTruthy();
});
