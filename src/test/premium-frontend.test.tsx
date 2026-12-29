import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GalleryItem } from "@/lib/cms";
import { MasonryGallery, stepGalleryIndex } from "@/components/site/MasonryGallery";
import { ProgressiveImage } from "@/components/site/ProgressiveImage";
import { ProjectCard } from "@/components/site/ProjectCard";
import { SiteNotFound } from "@/components/site/SiteNotFound";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    hash,
    children,
    ...props
  }: {
    to: string;
    hash?: string;
    children: React.ReactNode;
  }) => (
    <a href={to + (hash ? "#" + hash : "")} {...props}>
      {children}
    </a>
  ),
}));
afterEach(cleanup);

const images: GalleryItem[] = ["a", "b"].map((id) => ({
  id,
  title: "Villa " + id,
  alt: "Villa " + id,
  src: "https://example.com/same.webp",
  srcSm: "https://example.com/same.webp",
  theme: "Nature",
  project: "villa",
  visible: true,
}));

describe("premium public frontend", () => {
  it("keeps duplicate image URLs independently navigable, with keyboard and wraparound", () => {
    render(<MasonryGallery images={images} />);
    fireEvent.click(screen.getByRole("button", { name: "View larger: Villa b" }));
    const dialog = screen.getByRole("dialog");
    expect(screen.getByRole("heading", { name: "Villa b" })).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByRole("heading", { name: "Villa a" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByRole("heading", { name: "Villa b" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close gallery" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("supports empty galleries and safe index wrapping", () => {
    render(<MasonryGallery images={[]} />);
    expect(screen.getByText("No images in this collection yet.")).toBeInTheDocument();
    expect(stepGalleryIndex(0, -1, 2)).toBe(1);
    expect(stepGalleryIndex(1, 1, 2)).toBe(0);
    expect(stepGalleryIndex(0, 1, 0)).toBe(-1);
  });

  it("retains native images, tracks successful loads and errors, and never animates priority images", () => {
    const { rerender } = render(<ProgressiveImage src="/photo.webp" alt="Photo" loading="lazy" />);
    const img = screen.getByAltText("Photo");
    fireEvent.load(img);
    expect(img).toHaveAttribute("data-image-state", "loaded");
    expect(img).toHaveAttribute("data-image-reveal", "true");
    rerender(<ProgressiveImage src="/other.webp" alt="Photo" fetchPriority="high" />);
    expect(img).not.toHaveAttribute("data-image-reveal");
    fireEvent.error(img);
    expect(img).toHaveAttribute("data-image-state", "error");
  });

  it("does not substitute an unrelated project photo", () => {
    render(
      <ProjectCard
        title="Aurelia Villa"
        location="Thanno"
        status="Coming soon"
        summary="Project summary"
        cta="Explore"
      />,
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("Project visuals to be announced")).toBeInTheDocument();
    expect(screen.getByText("Coming soon")).toBeInTheDocument();
  });

  it("offers clear home and projects navigation on missing pages", () => {
    render(<SiteNotFound />);
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Return home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Explore projects" })).toHaveAttribute(
      "href",
      "/#projects",
    );
  });
});
