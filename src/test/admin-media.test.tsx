import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initialCms, invalidCmsImages, newBlock, type Media, type Page } from "@/lib/cms";
import { imageUrl, imageSrcSet } from "@/lib/image-url";
import { MediaImageField } from "@/components/admin/MediaImageField";
import { PagesEditor } from "@/components/admin/CmsDashboard";
import { CmsBlocks } from "@/components/site/CmsBlocks";
import { PublicCmsExtras } from "@/components/site/PublicCmsExtras";
import { buildProjectRow, type ProjectForm } from "@/lib/projects";

const mocks = vi.hoisted(() => ({
  saveCms: vi.fn().mockResolvedValue(undefined),
  uploadMedia: vi.fn(),
  registerMedia: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/lib/cms-admin", () => ({ db: {}, ensure: vi.fn(), readAdminCms: vi.fn(), ...mocks }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  useRouterState: () => "/",
}));
let publicCms = initialCms;
vi.mock("@/hooks/use-cms", () => ({ useCms: () => publicCms }));
vi.mock("@/components/site/EnquiryForm", () => ({ EnquiryForm: () => null }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
  publicCms = initialCms;
});

const localImage = "/__l5e/assets-v1/abc/photo.webp";
const media: Media = {
  id: "image",
  name: "villa.webp",
  url: "https://example.com/storage/villa.webp",
  type: "image/webp",
  path: "villa.webp",
  bytes: 12,
  folder: "Projects",
  created: "",
};
function Picker() {
  const [value, setValue] = useState("");
  return (
    <MediaImageField label="Project image" value={value} onChange={setValue} media={[media]} />
  );
}
const page = (slug: string): Page => ({
  slug,
  title: slug,
  description: "",
  published: true,
  navigation: false,
  seoTitle: "",
  seoDescription: "",
  blocks: [],
});

describe("CMS image source and publication", () => {
  it("accepts Lovable paths and direct HTTPS URLs, rejecting unsafe inputs", () => {
    expect(imageUrl("  " + localImage + "  ")).toBe(localImage);
    expect(imageUrl(media.url)).toBe(media.url);
    for (const url of [
      "//evil.example/image",
      "/\\evil.example",
      "javascript:alert(1)",
      "http://example.com/a",
      "https:example.com",
      "https://u:p@example.com/a",
    ])
      expect(imageUrl(url)).toBe("");
    expect(imageSrcSet(media.url, media.url)).toBeUndefined();
    expect(imageSrcSet(localImage, "/small.webp")).toContain("960w");
  });
  it("accepts a site-relative project image in the saved project row", () => {
    const form: ProjectForm = {
      name: "Aurelia Villa",
      location: "Thanno",
      statusLabel: "",
      summary: "",
      description: "",
      detailsText: "",
      highlightsText: "",
      imageUrl: localImage,
      isPublished: true,
    };
    const result = buildProjectRow(form);
    expect(result.ok && result.row.image_url).toBe(localImage);
  });
  it("previews selected and pasted images and reports a failed URL without erasing it", () => {
    render(<Picker />);
    fireEvent.change(screen.getByLabelText("Select Project image from library"), {
      target: { value: media.url },
    });
    expect(screen.getByRole("img")).toHaveAttribute("src", media.url);
    fireEvent.load(screen.getByRole("img"));
    expect(screen.getByRole("status")).toHaveTextContent("Image preview ready");
    fireEvent.change(screen.getByLabelText("Project image"), {
      target: { value: "  " + localImage },
    });
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("status")).toHaveTextContent("did not load as an image");
    expect(screen.getByLabelText("Project image")).toHaveValue("  " + localImage);
    fireEvent.click(screen.getByRole("button", { name: "Retry preview" }));
    expect(screen.getByRole("img")).toHaveAttribute("src", localImage);
  });
  it("uploads a decoded image, registers it in the library and uses its public URL", async () => {
    if (!URL.createObjectURL)
      Object.defineProperty(URL, "createObjectURL", {
        configurable: true,
        value: () => "blob:test",
      });
    if (!URL.revokeObjectURL)
      Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: () => {} });
    if (!HTMLImageElement.prototype.decode)
      Object.defineProperty(HTMLImageElement.prototype, "decode", {
        configurable: true,
        value: async () => {},
      });
    const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(HTMLImageElement.prototype, "decode").mockResolvedValue(undefined);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(100);
    vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(100);
    mocks.uploadMedia.mockResolvedValue(media);
    render(<Picker />);
    const file = new File(["image"], "villa.webp", { type: "image/webp" });
    fireEvent.change(screen.getByLabelText("Project image upload"), { target: { files: [file] } });
    await waitFor(() => expect(screen.getByLabelText("Project image")).toHaveValue(media.url));
    expect(create).toHaveBeenCalledWith(file);
    expect(mocks.registerMedia).toHaveBeenCalledWith(media);
  });
  it("does not overwrite another page while editing a temporary duplicate slug", async () => {
    render(
      <PagesEditor
        source={{ ...initialCms, pages: [page("first"), page("second")] }}
        refresh={vi.fn().mockResolvedValue(undefined)}
      />,
    );
    fireEvent.change(screen.getByLabelText("Choose page"), { target: { value: "1" } });
    fireEvent.change(screen.getByLabelText("URL slug"), { target: { value: "first" } });
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "New second title" } });
    fireEvent.click(screen.getByRole("button", { name: "Publish changes" }));
    expect(mocks.saveCms).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("URL slug"), { target: { value: "second new" } });
    fireEvent.click(screen.getByLabelText("Show in navigation"));
    fireEvent.click(screen.getByRole("button", { name: "Add section" }));
    fireEvent.change(screen.getByLabelText("Image"), { target: { value: localImage } });
    fireEvent.click(screen.getByRole("button", { name: "Publish changes" }));
    await waitFor(() => expect(mocks.saveCms).toHaveBeenCalledTimes(1));
    const saved = mocks.saveCms.mock.calls[0]![1];
    expect(saved[0]).toEqual(page("first"));
    expect(saved[1]).toMatchObject({
      slug: "second-new",
      title: "New second title",
      navigation: true,
      blocks: [{ image: localImage }],
    });
  });
  it("renders a visible page section image and validates image URLs before publishing", () => {
    const b = { ...newBlock(), title: "Villa concept", image: "  " + localImage + "  " };
    render(<CmsBlocks blocks={[b]} />);
    expect(screen.getByRole("img", { name: "Villa concept" })).toHaveAttribute("src", localImage);
    expect(invalidCmsImages("homeBlocks", [b])).toBe(false);
    expect(invalidCmsImages("homeBlocks", [{ ...b, image: "http://example.com/no.png" }])).toBe(
      true,
    );
  });
  it("shows the normalized popup banner source on the public site", async () => {
    publicCms = {
      ...initialCms,
      popups: [
        {
          id: "test",
          title: "Visit Aarvana",
          text: "Welcome",
          image: "  " + localImage + "  ",
          button: "",
          link: "",
          enabled: true,
          start: "",
          end: "",
          delay: 0,
          page: "",
          frequency: "always",
          enquiry: false,
        },
      ],
    };
    render(<PublicCmsExtras />);
    expect(await screen.findByRole("img", { name: "Visit Aarvana" })).toHaveAttribute(
      "src",
      localImage,
    );
  });
});

it("shows the configured WhatsApp label, supports dismissal and hides blank labels", () => {
  publicCms = {
    ...initialCms,
    whatsapp: {
      ...initialCms.whatsapp, enabled: true,
      position: "left", alwaysShowTooltip: true, tooltip: "Ask us",
    },
  };
  const { rerender } = render(<PublicCmsExtras />);
  const link = screen.getByRole("link", { name: "Ask us" });
  expect(link).toHaveTextContent("Ask us");
  expect(link).toHaveAttribute("data-side", "left");
  expect(link).toHaveAttribute("data-pinned", "true");
  fireEvent.keyDown(link, { key: "Escape" });
  expect(link).toHaveAttribute("data-dismissed", "true");
  fireEvent.focus(link);
  expect(link).toHaveAttribute("data-dismissed", "false");
  publicCms.whatsapp.tooltip = " ";
  rerender(<PublicCmsExtras />);
  expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveTextContent("");
  expect(screen.queryByText("Ask us")).toBeNull();
});
