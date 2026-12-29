import { describe, it, expect } from "vitest";
import { mergeCms, initialCms, safeLink, safeImage } from "@/lib/cms";
import { orderedSections } from "@/components/site/CmsBlocks";
describe("CMS compatibility and publication", () => {
  it("retains original hero, gallery and navigation without new records", () => {
    const c = mergeCms([]);
    expect(c.hero.image).toBe(initialCms.hero.image);
    expect(c.gallery.length).toBeGreaterThan(0);
    expect(c.navigation.find((l) => l.url === "@projects")).toBeTruthy();
  });
  it("preserves unrelated defaults and skips media inventory", () => {
    const c = mergeCms([
      { key: "hero", data: { headline: "New title" } },
      { key: "media", data: [{ url: "private inventory" }] },
      { key: "unknown", data: { a: 1 } },
    ]);
    expect(c.hero.headline).toBe("New title");
    expect(c.hero.accent).toBe(initialCms.hero.accent);
    expect(c.media).toEqual([]);
  });
  it("rejects executable and protocol-relative URLs", () => {
    expect(safeLink("javascript:alert(1)")).toEqual("");
    expect(safeLink("//evil.example")).toEqual("");
    expect(safeImage("data:text/html,foo")).toEqual("");
    expect(safeLink("/contact")).toBe("/contact");
    expect(safeImage("https://example.com/img.webp")).toBeTruthy();
  });
  it("orders visible sections without deleting existing unsorted sections", () => {
    const r = orderedSections(["b", "a"], ["a"], { a: <p>A</p>, b: <p>B</p>, c: <p>C</p> });
    expect(r.map((x) => x.key)).toEqual(["b", "c"]);
  });
});
