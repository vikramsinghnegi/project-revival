import { expect, it } from "vitest";
import { menuEntries, overflowLinks } from "@/lib/header-menu";
import { safeLink } from "@/lib/cms";
const urls = ["/", "/about", "@projects", "/gallery", "/pages/regional-developments", "/contact"];
const widths = [48, 79, 105, 78, 209, 98];

it("fits standard desktop links and ignores blank or invalid entries", () => {
  const items = urls.map((url) => ({ url, label: url, enabled: true }));
  const list = menuEntries(
    [
      ...items,
      { url: "/new", label: "  ", enabled: true },
      { url: "javascript:alert(1)", label: "Invalid", enabled: true },
      { url: "/contact/", label: "Contact", enabled: true },
      { url: "/hidden", label: "Draft", enabled: false },
    ],
    safeLink,
  );
  expect(list.map((l) => l.url)).toEqual(urls);
  expect(overflowLinks(urls, widths, 880, 20, 70)).toEqual([]);
});
it("keeps a seventh item when it fits", () => {
  expect(overflowLinks([...urls, "/new"], [...widths, 70], 900, 20, 70)).toEqual([]);
});
it("reserves More and drops only the extra page first", () => {
  expect(overflowLinks([...urls, "/new"], [...widths, 200], 820, 20, 70)).toEqual(["/new"]);
});
it("keeps Projects available when shrinking and restores links when resized", () => {
  expect(overflowLinks(urls, widths, 475, 12, 70)).not.toContain("@projects");
  expect(overflowLinks(urls, widths, 475, 12, 70)).not.toContain("/contact");
  expect(overflowLinks(urls, widths, 920, 20, 70)).toEqual([]);
});
