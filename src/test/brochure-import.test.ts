import { it, expect } from "vitest";
import { newProjectExtra } from "@/lib/cms";
import { newWorkspace } from "@/lib/project-workspace";
import { dharkotHash, aureliaHash } from "@/lib/brochure-reader";
import { suggestions, selected, fillWorkspace } from "@/lib/brochure-fill";

const scan = {
  hash: "future",
  pages: [
    "Project: Hillside\nLocation: Dehradun\nConfiguration: 4 BHK\nAmenities: Garden, Parking\nPrice: 50\nAvailability: sold",
  ],
  images: [],
  warnings: [],
};
it("protects existing content, hidden tabs and private sales data across repeated imports", () => {
  const extra = {
    ...newProjectExtra(),
    workspace: newWorkspace(),
    brochure: "old.pdf",
    seoTitle: "Manual",
  };
  extra.workspace.hidden.push("gallery");
  extra.workspace.specs["bhk"] = "Custom";
  const fields = suggestions(scan, "Hillside", "hillside", undefined, extra);
  expect(selected(fields)).toMatchObject({ locationDescription: "Dehradun" });
  const assets = [
    { use: "Gallery" as const, title: "Hillside", url: "/hill.jpg", page: 1 },
  ];
  const once = { ...extra, ...fillWorkspace(extra, fields, assets, "") };
  const twice = { ...once, ...fillWorkspace(once, fields, assets, "") };
  expect(twice).toEqual(once);
  expect(twice.workspace?.rows.amenities).toHaveLength(2);
  expect(twice.workspace?.hidden).toEqual(["gallery"]);
  expect(twice.workspace?.specs["bhk"]).toBe("Custom");
  expect(twice.seoTitle).toBe("Manual");
  expect(twice.brochure).toBe("old.pdf");
  expect(twice.workspace?.rows.availability).toBeUndefined();
  expect(extra.workspace.rows).toEqual({});
});
it("keeps brochure presets separate and supports any new project", () => {
  for (const [hash, slug, location] of [
    [dharkotHash, "dharkot-ridge", "Dharkot"],
    [aureliaHash, "aurelia-villa-thanno", "Bhogpur"],
    ["future", "hillside", "Dehradun"],
  ] as const) {
    const fields = suggestions(
      { ...scan, hash },
      "",
      slug,
      undefined,
      newProjectExtra(),
    );
    expect(selected(fields)["locationDescription"]).toContain(location);
  }
});
