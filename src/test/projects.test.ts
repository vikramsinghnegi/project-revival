import { describe, expect, it } from "vitest";

import { buildProjectRow, slugify, toDetails, type ProjectForm } from "@/lib/projects";

const form: ProjectForm = {
  name: "Aurelia Villa – Thanno",
  location: "Thanno",
  statusLabel: "",
  summary: "Discover the project in Thanno.",
  description: "",
  detailsText: "Location: Thanno\nPricing & availability: On enquiry",
  highlightsText: "",
  imageUrl: "",
  isPublished: true,
};

describe("upcoming projects", () => {
  it("builds the page address from the project name", () => {
    expect(slugify("Aurelia Villa – Thanno")).toBe("aurelia-villa-thanno");
    const result = buildProjectRow(form);
    expect(result.ok && result.row.slug).toBe("aurelia-villa-thanno");
  });

  it("requires a name and a location", () => {
    expect(buildProjectRow({ ...form, name: "" }).ok).toBe(false);
    expect(buildProjectRow({ ...form, location: "" }).ok).toBe(false);
  });

  it("does not let a new project take over the Dharkot Ridge page", () => {
    expect(buildProjectRow({ ...form, name: "Dharkot Ridge" }).ok).toBe(false);
  });

  it("reads details written as one 'Label: value' per line", () => {
    const result = buildProjectRow(form);
    expect(result.ok && result.row.details).toEqual([
      { label: "Location", value: "Thanno" },
      { label: "Pricing & availability", value: "On enquiry" },
    ]);
    expect(buildProjectRow({ ...form, detailsText: "No colon here" }).ok).toBe(false);
  });

  it("says details are to be announced when no status is given", () => {
    const result = buildProjectRow(form);
    expect(result.ok && result.row.status_label).toBe("Details to be announced");
  });

  it("only accepts secure image links", () => {
    expect(buildProjectRow({ ...form, imageUrl: "http://example.com/a.jpg" }).ok).toBe(false);
    const ok = buildProjectRow({ ...form, imageUrl: "https://example.com/a.jpg" });
    expect(ok.ok && ok.row.image_url).toBe("https://example.com/a.jpg");
  });

  it("ignores saved detail rows that are not label and value text", () => {
    expect(toDetails([{ label: "A", value: "B" }, { label: 1 }, "x", null])).toEqual([{ label: "A", value: "B" }]);
  });
});
