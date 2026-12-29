import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { it, expect, vi, afterEach } from "vitest";
import { initialCms, newBlock, invalidCmsImages } from "@/lib/cms";
import { getLiving, livingOrder, editLiving, livingError } from "@/lib/art-living";
import { regularHomeBlocks } from "@/lib/home-faq";
import { replaceRegularHomeBlocks } from "@/lib/home-growth";
import { HomeBlocks } from "@/components/admin/CmsDashboard";
import { ArtLiving } from "@/components/site/ArtLiving";
const mocks = vi.hoisted(() => ({
  saveCms: vi.fn().mockResolvedValue(undefined),
  uploadMedia: vi.fn(),
  registerMedia: vi.fn(),
}));
vi.mock("@/lib/cms-admin", () => ({ db: {}, ensure: vi.fn(), readAdminCms: vi.fn(), ...mocks }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it("uploads and selects independent photos, retaining their titles when reordered and published", async () => {
  const media = {
    id: "one",
    name: "garden.webp",
    path: "garden.webp",
    url: "/garden.webp",
    bytes: 123,
    type: "image/webp",
    created: "",
    folder: "Photos",
  };
  const old = newBlock();
  render(
    <HomeBlocks
      mode="living"
      source={{ ...initialCms, homeBlocks: [old], media: [media] }}
      refresh={async () => {}}
    />,
  );
  const panel = within(
    screen.getByRole("heading", { name: "The Art of Living" }).closest("section")!,
  );
  expect(panel.getAllByLabelText(/Row \d+ image upload/)).toHaveLength(4);
  vi.stubGlobal(
    "Image",
    class {
      naturalWidth = 1200;
      naturalHeight = 900;
      async decode() {}
    },
  );
  vi.stubGlobal(
    "URL",
    class extends URL {
      static override createObjectURL() {
        return "blob:local";
      }
      static override revokeObjectURL() {}
    },
  );
  mocks.uploadMedia.mockResolvedValue({ ...media, id: "two", url: "/new.webp" });
  fireEvent.change(panel.getByLabelText("Row 02 image upload"), {
    target: { files: [new File(["pic"], "new.webp", { type: "image/webp" })] },
  });
  await waitFor(() => expect(panel.getByLabelText("Row 02 image")).toHaveValue("/new.webp"));
  fireEvent.change(panel.getByLabelText("Select Row 01 image from library"), {
    target: { value: media.url },
  });
  fireEvent.click(panel.getAllByText("Move down")[0]!);
  fireEvent.click(panel.getByRole("button", { name: "Save draft" }));
  await waitFor(() =>
    expect(mocks.saveCms).toHaveBeenCalledWith("homeBlocks", expect.any(Array), false),
  );
  await waitFor(() => expect(panel.getByRole("button", { name: "Publish changes" })).toBeEnabled());
  fireEvent.click(panel.getByRole("button", { name: "Publish changes" }));
  await waitFor(() =>
    expect(mocks.saveCms).toHaveBeenCalledWith("homeBlocks", expect.any(Array), true),
  );
  const blocks = mocks.saveCms.mock.calls[1]![1];
  expect(
    getLiving(blocks)
      .rows.slice(0, 2)
      .map((r) => [r.title, r.image]),
  ).toEqual([
    ["Timeless Design", "/new.webp"],
    ["Rooted in Nature", "/garden.webp"],
  ]);
  expect(regularHomeBlocks(blocks)).toEqual([old]);
  expect(getLiving(replaceRegularHomeBlocks(blocks, []))).toEqual(getLiving(blocks));
});
it("places the section after About and rejects invalid pictures", () => {
  expect(livingOrder(["about", "projects"])).toEqual(["about", "living", "projects"]);
  const blocks = editLiving([], (v) => ({
    ...v,
    rows: [{ ...v.rows[0]!, image: "javascript:bad" }],
  }));
  expect(invalidCmsImages("homeBlocks", blocks)).toBe(true);
  expect(livingError(getLiving(blocks))).toBeTruthy();
});
it("expands one picture at a time and respects hidden sections", () => {
  const value = getLiving([]);
  const { rerender } = render(<ArtLiving value={value} brand={initialCms.brand} />);
  const first = screen.getByRole("button", { name: /Rooted in Nature/ });
  fireEvent.click(first);
  expect(first).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(screen.getByRole("button", { name: /Elevated Living/ }));
  expect(first).toHaveAttribute("aria-expanded", "false");
  rerender(<ArtLiving value={{ ...value, visible: false }} brand={initialCms.brand} />);
  expect(screen.queryByText("Rooted in Nature")).toBeNull();
});
