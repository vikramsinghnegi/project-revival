import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { isLegalPage, legalParagraphs, LegalDocument } from "@/components/site/LegalDocument";
import type { Page } from "@/lib/cms";

describe("legal page layout", () => {
  it("uses the document layout only for legal slugs", () => {
    expect(isLegalPage("terms-and-conditions")).toBe(true);
    expect(isLegalPage("project-disclosures")).toBe(true);
    expect(isLegalPage("our-team")).toBe(false);
  });
  it("styles numbered headings without altering their text", () => {
    expect(
      legalParagraphs("1. Website Usage\r\n\r\nTerms apply.\n\n2. Property Information"),
    ).toEqual([
      { value: "1. Website Usage", heading: true },
      { value: "Terms apply.", heading: false },
      { value: "2. Property Information", heading: true },
    ]);
  });
  it("shows saved copy with centered document and excludes hidden blocks", () => {
    const page: Page = {
      slug: "terms-and-conditions",
      title: "Terms & Conditions",
      description: "Site terms",
      published: true,
      navigation: false,
      seoTitle: "",
      seoDescription: "",
      blocks: [
        {
          id: "visible",
          title: "Terms & Conditions",
          text: "1. Website Usage\n\nOriginal saved copy.",
          image: "",
          link: "",
          button: "",
          visible: true,
        },
        {
          id: "hidden",
          title: "Hidden heading",
          text: "Private text",
          image: "",
          link: "",
          button: "",
          visible: false,
        },
      ],
    };
    render(<LegalDocument page={page} />);
    expect(screen.getAllByRole("heading", { name: "Terms & Conditions" })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "1. Website Usage" })).toBeInTheDocument();
    expect(screen.getByText("Original saved copy.")).toBeInTheDocument();
    expect(screen.queryByText("Private text")).not.toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveClass("mx-auto");
  });
});
