import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initialCms, type Cms } from "@/lib/cms";
import { HomeHero } from "@/components/site/HomeHero";
import { ARTIST_LABEL } from "@/lib/site";

let content: Cms;
vi.mock("@/hooks/use-cms", () => ({
  useCms: () => content,
  usePhoto:
    () =>
    <T,>(image: T) =>
      image,
}));

afterEach(cleanup);

describe("refined home hero", () => {
  it("preserves CMS copy, image, controls and artist disclosure, with explicit mobile image source", () => {
    content = {
      ...initialCms,
      hero: {
        ...initialCms.hero,
        headline: "Configured heading",
        accent: "Configured accent",
        image: "https://example.com/desktop.webp",
        mobile: "https://example.com/mobile.webp",
        button: "Explore our projects",
        buttonUrl: "#projects",
        secondary: "Book a visit",
        secondaryUrl: "/contact",
        overlay: 0.35,
      },
    };
    const { container } = render(<HomeHero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Configured heading");
    expect(screen.getByRole("img")).toHaveAttribute("src", "https://example.com/desktop.webp");
    const mobile = container.querySelector("picture source");
    expect(mobile).toHaveAttribute("media", "(max-width: 767px)");
    expect(mobile).toHaveAttribute("srcset", "https://example.com/mobile.webp");
    expect(screen.getByRole("link", { name: "Explore our projects" })).toHaveAttribute(
      "href",
      "#projects",
    );
    expect(screen.getByRole("link", { name: "Book a visit" })).toHaveAttribute("href", "/contact");
    expect(screen.getByText(ARTIST_LABEL)).toBeInTheDocument();
    expect(container.querySelector('[style="opacity: 0.35;"]')).not.toBeNull();
    expect(screen.getByRole("link", { name: "Scroll to about" })).toHaveClass("right-24");
  });

  it("preserves video source, autoplay, muted loop, poster, and reduced-motion photo fallback", () => {
    content = initialCms;
    render(<HomeHero videoUrl="https://example.com/hero.mp4" />);
    const video = screen.getByTestId("hero-video") as HTMLVideoElement;
    expect(video.src).toBe("https://example.com/hero.mp4");
    expect(video.autoplay).toBe(true);
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video).toHaveAttribute("poster");
    expect(video).toHaveClass("motion-reduce:hidden");
    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("omits the scroll link when About is hidden and rejects invalid mobile sources", () => {
    content = {
      ...initialCms,
      homeHidden: ["about"],
      hero: { ...initialCms.hero, mobile: "javascript:alert(1)" },
    };
    const { container } = render(<HomeHero />);
    expect(container.querySelector("picture source")).toBeNull();
    expect(screen.queryByRole("link", { name: "Scroll to about" })).not.toBeInTheDocument();
  });
});
