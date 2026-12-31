import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BrandEditor, CopyEditor } from "@/components/admin/CmsDashboard";
import { initialCms, mergeCms, type Cms } from "@/lib/cms";
import { imageDisclosure } from "@/lib/image-disclosure";
import { ARTIST_LABEL } from "@/lib/site";
import { HomeHero } from "@/components/site/HomeHero";
import { ArtistLabel, Photo } from "@/components/site/Photo";
import { ProjectCard } from "@/components/site/ProjectCard";
import { MasonryGallery } from "@/components/site/MasonryGallery";
import { COPY_FIELDS } from "@/lib/cms-copy.generated-data";
import { copyFieldPresentation } from "@/lib/copy-editor-fields";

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
let content: Cms = initialCms;
vi.mock("@/hooks/use-cms", () => ({
  useCms: () => content,
  useCopy: () => (key: string, fallback: string) => content.copy[key] ?? fallback,
  usePhoto:
    () =>
    <T,>(image: T) =>
      image,
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  content = initialCms;
});

const url = "https://example.com/actual.webp";
const image = { src: url, srcSm: url, alt: "Actual photo" };

describe("image disclosure and admin editing", () => {
  it("keeps legacy defaults and text, accepts per-image overrides, and preserves existing brand values", () => {
    const cms = mergeCms([
      {
        key: "brand",
        data: {
          name: "Saved brand",
          imageDisclosureVisible: false,
          imageDisclosures: { [url]: { visible: true, text: "Actual site photo" } },
        },
      },
    ]);
    expect(cms.brand.name).toBe("Saved brand");
    expect(imageDisclosure(initialCms.brand)).toBe(ARTIST_LABEL);
    expect(imageDisclosure(initialCms.brand, url, "Existing custom caption")).toBe(
      "Existing custom caption",
    );
    expect(imageDisclosure(cms.brand, url)).toBe("Actual site photo");
    expect(imageDisclosure(cms.brand, "/other.webp")).toBeNull();
    expect(imageDisclosure({ imageDisclosureText: "Concept image" }, url)).toBe("Concept image");
    expect(imageDisclosure({ imageDisclosures: { [url]: { visible: false } } }, url)).toBeNull();
  });

  it("updates hero, individual photos, cards and gallery labels without removing their images", () => {
    content = {
      ...initialCms,
      hero: { ...initialCms.hero, image: url },
      brand: { ...initialCms.brand, imageDisclosureVisible: false },
    };
    const { rerender } = render(<HomeHero />);
    expect(screen.queryByText(ARTIST_LABEL)).not.toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute("src", url);
    content = {
      ...content,
      brand: {
        ...content.brand,
        imageDisclosures: { [url]: { visible: true, text: "Current site photograph" } },
      },
    };
    rerender(<HomeHero />);
    expect(screen.getByText("Current site photograph")).toBeInTheDocument();
    rerender(<Photo image={image} />);
    expect(screen.getByText("Current site photograph")).toBeInTheDocument();
    rerender(<ArtistLabel imageSrc="/another.webp" />);
    expect(screen.queryByText(ARTIST_LABEL)).not.toBeInTheDocument();
    rerender(
      <ProjectCard
        title="Project"
        location="Dehradun"
        cta="Explore"
        image={image}
        disclosure={null}
      />,
    );
    expect(screen.getByAltText("Actual photo")).toBeInTheDocument();
    expect(screen.queryByText(ARTIST_LABEL)).not.toBeInTheDocument();
    rerender(
      <MasonryGallery
        images={[
          { ...image, id: "one", title: "Photo", project: "one", theme: "Nature", visible: true },
        ]}
        disclosureSettings={content.brand}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "View larger: Photo" }));
    expect(screen.getByText("Current site photograph")).toBeInTheDocument();
  });

  it("publishes new disclosure controls using existing brand CMS record with other settings intact", async () => {
    const source = { ...initialCms, brand: { ...initialCms.brand, name: "Existing brand" } };
    render(<BrandEditor source={source} refresh={vi.fn().mockResolvedValue(undefined)} />);
    fireEvent.click(screen.getByLabelText("Show image disclosure by default"));
    fireEvent.change(screen.getByLabelText("Default disclosure text (optional)"), {
      target: { value: "Concept visual" },
    });
    fireEvent.click(screen.getByText("Individual image settings"));
    fireEvent.change(screen.getByLabelText("Or paste exact image URL"), { target: { value: url } });
    fireEvent.change(screen.getByLabelText("Image label visibility"), {
      target: { value: "show" },
    });
    fireEvent.change(screen.getByLabelText("Custom image disclosure (optional)"), {
      target: { value: "Current site photo" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Publish changes" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalledTimes(1));
    expect(saveCms).toHaveBeenCalledWith(
      "brand",
      expect.objectContaining({
        name: "Existing brand",
        logo: source.brand.logo,
        imageDisclosureVisible: false,
        imageDisclosureText: "Concept visual",
        imageDisclosures: { [url]: { visible: true, text: "Current site photo" } },
      }),
      true,
    );
  });

  it("uses meaningful copy labels and groups, searches edited values and preserves unrelated CMS keys", async () => {
    const source = {
      ...initialCms,
      copy: { "about.4": "Existing edited subtitle", "index.5": "Keep other page" },
    };
    render(
      <CopyEditor source={source} refresh={vi.fn().mockResolvedValue(undefined)} page="built-in" />,
    );
    const group = screen.getByText("Philosophy").closest("details")!;
    fireEvent.click(screen.getByText("Philosophy"));
    expect(within(group).getByLabelText("Section subtitle")).toHaveValue(
      "Existing edited subtitle",
    );
    expect(screen.queryByText("The Aarvana Philosophy")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Find text"), {
      target: { value: "Existing edited subtitle" },
    });
    expect(screen.getByLabelText("Section subtitle")).toHaveValue("Existing edited subtitle");
    fireEvent.change(screen.getByLabelText("Section subtitle"), {
      target: { value: "New subtitle" },
    });
    expect(screen.getByLabelText("Section subtitle")).toHaveValue("New subtitle");
    fireEvent.click(screen.getByRole("button", { name: "Publish changes" }));
    await waitFor(() =>
      expect(saveCms).toHaveBeenCalledWith(
        "copy",
        { "about.4": "New subtitle", "index.5": "Keep other page" },
        true,
      ),
    );
    expect(
      COPY_FIELDS.filter((f) => f.page === "about").every(
        (f) => copyFieldPresentation(f).label !== f.text,
      ),
    ).toBe(true);
  });
});

it("opens published About text before a conflicting draft and restores one field without publishing", async () => {
  const published = { ...initialCms, copy: { "about.1": "Live hillside heading" } };
  const source = { ...initialCms, copy: { "about.1": "Older draft", "index.5": "Keep home" } };
  render(<CopyEditor page="built-in" source={source} published={published}
    upcoming={[{ name: "Aurelia Villa – Thanno", location: "Thanno", slug: "aurelia" }]}
    refresh={vi.fn().mockResolvedValue(undefined)} />);
  expect(screen.getAllByText("Live hillside heading").length).toBeGreaterThan(0);
  expect(screen.getByText("Aurelia Villa – Thanno · Thanno")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Publish changes" })).toBeNull();
  fireEvent.click(screen.getByText("Edit draft"));
  expect(screen.getByDisplayValue("Older draft")).toBeInTheDocument();
  fireEvent.click(screen.getByText("Use published text"));
  expect(screen.getByDisplayValue("Live hillside heading")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
  await waitFor(() => expect(saveCms).toHaveBeenCalledWith("copy",
    { "about.1": "Live hillside heading", "index.5": "Keep home" }, false));
});

it("uses published project visibility and the same hidden-project fallback as About", () => {
  const published = { ...initialCms, dharkot: { ...initialCms.dharkot, visible: false } };
  render(<CopyEditor page="built-in" source={initialCms} published={published} refresh={vi.fn()} />);
  expect(screen.queryByText("Featured Project")).toBeNull();
  expect(screen.getByDisplayValue(/Our projects sit in the hills/)).toBeInTheDocument();
  expect(screen.queryByDisplayValue(/twelve 200-gaj plots/)).toBeNull();
});
