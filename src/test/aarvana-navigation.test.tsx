import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { TalkLabel, contactLast } from "@/components/site/Header";
import { sectionName } from "@/components/site/PublicMotion";

vi.mock("@/hooks/use-cms", () => ({ useCms: vi.fn(), usePhoto: vi.fn() }));
vi.mock("@/hooks/use-projects", () => ({ useProjects: vi.fn() }));
afterEach(cleanup);
it("places Contact after CMS pages without changing the stored menu", () => {
  const items = ["/", "/contact", "@projects", "/pages/growth"].map((url) => ({ url }));
  expect(contactLast(items).map((i) => i.url)).toEqual([
    "/",
    "@projects",
    "/pages/growth",
    "/contact",
  ]);
  expect(items[1]?.url).toBe("/contact");
});
it("rolls one accessible CTA and preserves custom titles", () => {
  const { rerender } = render(
    <a href="/contact">
      <TalkLabel label="Enquire Now" />
    </a>,
  );
  expect(screen.getByRole("link", { name: "Let’s talk" })).toHaveAttribute("href", "/contact");
  rerender(
    <a href="/contact">
      <TalkLabel label="Book a tour" />
    </a>,
  );
  expect(screen.getByRole("link", { name: "Book a tour" })).toBeVisible();
});
it("uses section labels, CMS headings, and page fallbacks", () => {
  const section = document.createElement("section");
  expect(sectionName(section, "Home")).toBe("Home");
  section.innerHTML = '<p class="eyebrow">The Philosophy</p><h2>Long title</h2>';
  expect(sectionName(section, "Home")).toBe("The Philosophy");
  section.id = "art-of-living";
  expect(sectionName(section, "Home")).toBe("Art of Living");
  expect(sectionName(document.createElement("footer"), "Home")).toBe("Footer");
});

import { PublicMotion } from "@/components/site/PublicMotion";
vi.mock("lenis", () => ({
  default: class {
    destroy() {}
  },
}));
it("updates the desktop ruler on scroll", () => {
  vi.stubGlobal("innerWidth", 1440);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: !query.includes("reduced"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const scroll = { scrollTop: 0, scrollHeight: 2000, clientHeight: 1000 };
  const original = Object.getOwnPropertyDescriptor(document, "scrollingElement");
  Object.defineProperty(document, "scrollingElement", { configurable: true, value: scroll });
  let frame = () => {};
  vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
    frame = callback;
    return 1;
  });
  try {
    const { container, unmount } = render(
      <>
        <PublicMotion pathname="/" />
        <main className="aarvana-public-page">
          <section id="projects" />
        </main>
      </>,
    );
    const section = container.querySelector("section")!;
    vi.spyOn(section, "getBoundingClientRect").mockReturnValue({ ...section.getBoundingClientRect(), top: 100, bottom: 820, height: 720 });
    scroll.scrollTop = 410;
    window.dispatchEvent(new Event("scroll"));
    frame();
    expect(container.querySelector(".aarvana-scroll-readout")).toHaveTextContent("Projects41%");
    unmount();
  } finally {
    if (original) Object.defineProperty(document, "scrollingElement", original);
    else Reflect.deleteProperty(document, "scrollingElement");
    vi.unstubAllGlobals();
  }
});
