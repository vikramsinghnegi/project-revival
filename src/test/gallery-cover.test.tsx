import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { PhotosEditor } from "@/components/admin/CmsDashboard";
import { GalleryBackground } from "@/components/site/GalleryBackground";
import { coverKeys, galleryCover, resetCover } from "@/lib/gallery-cover";
import { initialCms, invalidCmsImages, mergeCms } from "@/lib/cms";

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
afterEach(cleanup);

it("starts green, accepts one mobile image and resets just the cover", () => {
  const photos = { other: "/keep.jpg", [coverKeys.mobile]: "/phone.webp" };
  const { container, rerender } = render(<GalleryBackground photos={{}} />);
  expect(container.querySelector("img")).toBeNull();
  rerender(<GalleryBackground photos={photos} />);
  expect(container.querySelector("img")).toHaveAttribute("src", "/phone.webp");
  expect(resetCover(photos)).toEqual({ other: "/keep.jpg" });
});
it("validates both image URLs, clamps controls and preserves the saved logo", () => {
  for (const key of [coverKeys.desktop, coverKeys.mobile]) {
    expect(invalidCmsImages("photos", { [key]: "javascript:bad" })).toBe(true);
  }
  const settings = { [coverKeys.position]: "invalid", [coverKeys.shade]: "101" };
  expect(galleryCover(settings)).toMatchObject({ position: "center", shade: 90 });
  expect(mergeCms([]).brand.headerFullLogo).toBe(true);
  expect(mergeCms([{ key: "brand", data: { emblem: "/custom.png" } }]).brand.emblem).toBe(
    "/custom.png",
  );
});
it("previews both sizes, saves a draft and publishes without deleting shared images", async () => {
  render(
    <PhotosEditor
      source={{ ...initialCms, photos: { other: "/keep.jpg" } }}
      refresh={async () => {}}
      gallery
    />,
  );
  const panel = screen.getByText("Hero Background").closest("section")!;
  const ui = within(panel);
  const set = (label: string, value: string) =>
    fireEvent.change(ui.getByLabelText(label), { target: { value } });
  set("Desktop background image", "/wide.webp");
  set("Mobile background image", "/phone.webp");
  set("Image position", "left");
  fireEvent.change(ui.getByRole("slider"), { target: { value: "40" } });
  expect(panel.querySelector("picture img")).toHaveAttribute("src", "/wide.webp");
  fireEvent.click(ui.getByText("Preview mobile"));
  expect(panel.querySelector("picture img")).toHaveAttribute("src", "/phone.webp");
  fireEvent.click(ui.getByText("Save draft"));
  const values = {
    other: "/keep.jpg",
    [coverKeys.desktop]: "/wide.webp",
    [coverKeys.mobile]: "/phone.webp",
    [coverKeys.position]: "left",
    [coverKeys.shade]: "40",
  };
  await waitFor(() => expect(saveCms).toHaveBeenCalledWith("photos", values, false));
  await waitFor(() => expect(ui.getByRole("button", { name: "Publish changes" })).toBeEnabled());
  fireEvent.click(ui.getByText("Publish changes"));
  await waitFor(() => expect(saveCms).toHaveBeenCalledWith("photos", values, true));
  await waitFor(() => expect(ui.getByText("Restore green background")).toBeEnabled());
  fireEvent.click(ui.getByText("Restore green background"));
  expect(panel.querySelector("picture")).toBeNull();
});
