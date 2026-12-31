import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ProjectExtras } from "@/components/admin/CmsDashboard";
import { initialCms } from "@/lib/cms";
import { dharkotMedia } from "@/lib/dharkot-media";
import { dharkotPhotoKeys, newWorkspace, workspaceImages } from "@/lib/project-workspace";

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

const photo = { src: "/old.webp", srcSm: "/small.webp", alt: "Road" };
it("falls back to the original sources with no overrides", () => {
  const media = dharkotMedia();
  expect(media.mobile).toBe("");
  expect(media.map(photo)).toEqual({ ...photo, visible: true });
  expect(media.entrance(photo)).toEqual({ ...photo, visible: true });
});
it("keeps visibility, alt text and mobile cover independent", () => {
  const media = dharkotMedia({
    mobileCover: "/mobile.jpg",
    mapImage: "/map.webp",
    mapImageAlt: "Route",
    entranceImageHidden: "yes",
    coverShade: "90",
    coverPosition: "right",
  });
  expect(media.mobile).toBe("/mobile.jpg");
  expect(media.position).toBe("right");
  expect(media.shade).toBe(0.75);
  expect(media.map(photo)).toEqual({
    src: "/map.webp",
    srcSm: "/map.webp",
    alt: "Route",
    visible: true,
  });
  expect(media.entrance(photo)).toEqual({ ...photo, visible: false });
});
it("checks each new upload and ignores unsafe URLs", () => {
  for (const key of ["mobileCover", "mapImage", "entranceImage", ...dharkotPhotoKeys.map(k => "photo-" + k)]) {
    const w = newWorkspace();
    w.values[key] = "javascript:invalid";
    expect(workspaceImages(w)).toContain("javascript:invalid");
    const media = dharkotMedia(w.values);
    expect(media.mobile).toBe("");
    expect(media.map(photo).src).toBe(photo.src);
    expect(media.entrance(photo).src).toBe(photo.src);
  }
});
it("saves map and road independently after restoring a mobile cover", async () => {
  render(<ProjectExtras source={initialCms} refresh={async () => undefined} projects={[]} />);
  const change = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  change("Mobile cover", "/mobile.jpg");
  fireEvent.click(screen.getByRole("button", { name: "Restore default" }));
  change("01 · Top — Conceptual aerial view", "/top.webp");
  change("02 · Bottom left — Reverse view", "/left.webp");
  change("03 · Bottom right — Villas at sunrise", "/right.webp");
  change("Master suite", "/suite.webp");
  change("Garden path", "/path.webp");
  change("Connectivity map", "/new-map.webp");
  change("Entrance road photo", "/entrance.jpg");
  fireEvent.click(screen.getByLabelText("Show connectivity map"));
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
  await waitFor(() => expect(saveCms).toHaveBeenCalled());
  expect(saveCms.mock.calls[0]![1]["dharkot-ridge"].workspace.values).toMatchObject({
    "photo-masterplanAerial": "/top.webp",
    "photo-masterplanReverse": "/left.webp",
    "photo-villasSunrise": "/right.webp",
    "photo-masterSuite": "/suite.webp",
    "photo-gardenPathVillas": "/path.webp",
    mobileCover: "",
    mapImage: "/new-map.webp",
    entranceImage: "/entrance.jpg",
    mapImageHidden: "yes",
  });
});
