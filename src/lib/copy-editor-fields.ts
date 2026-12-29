// Presentation metadata only. The original CMS keys and generated copy stay unchanged.
type CopyField = { key: string; page: string; text: string };
type FieldGroup = readonly [string, number, readonly string[]];
const groups: Record<string, FieldGroup[]> = {
  index: [
    [
      "Page messages",
      0,
      ["Error heading", "Retry button", "Not found heading", "Project enquiry button"],
    ],
    [
      "About Aarvana",
      4,
      ["Section subtitle", "Main heading", "Heading accent", "Introduction", "Button label"],
    ],
    [
      "Featured projects",
      9,
      [
        "Section subtitle",
        "Main heading",
        "Introduction",
        "Image disclosure (legacy)",
        "Project location",
        "Project name",
        "Project summary",
        "Button label",
      ],
    ],
    [
      "Location & connectivity",
      17,
      ["Section subtitle", "Main heading", "Heading accent", "Introduction", "Button label"],
    ],
    [
      "Philosophy",
      22,
      [
        "Section subtitle",
        "Main heading",
        "Heading accent",
        "Description",
        "Image disclosure (legacy)",
      ],
    ],
    [
      "Lifestyle & gallery",
      27,
      ["Section subtitle", "Main heading", "Gallery button", "Visuals notice"],
    ],
    [
      "Enquiry",
      31,
      ["Section subtitle", "Main heading", "Heading accent", "Introduction", "Contact button"],
    ],
  ],
  about: [
    ["Who we are", 0, ["Section subtitle", "Main heading", "Introduction", "Second paragraph"]],
    ["Philosophy", 4, ["Section subtitle", "Main heading", "Heading accent", "Description"]],
    ["Our projects", 8, ["Section subtitle", "Main heading", "Site visit button"]],
    [
      "Company profile",
      11,
      ["Section subtitle", "Company name", "Company description", "Company records notice"],
    ],
  ],
  contact: [
    [
      "Contact details",
      0,
      [
        "Section subtitle",
        "Main heading",
        "WhatsApp label",
        "Instagram label",
        "Region label",
        "Site visit notice",
      ],
    ],
  ],
  "projects.dharkot-ridge": [
    ["Hero actions", 0, ["Site visit button", "Location button"]],
    [
      "Project overview",
      2,
      ["Section subtitle", "Project heading", "Description", "Project notice"],
    ],
    [
      "Interiors",
      6,
      ["Section subtitle", "Main heading", "Heading accent", "Description", "Visuals notice"],
    ],
    ["Outdoor living", 11, ["Section subtitle", "Main heading", "Heading accent", "Description"]],
    ["Master plan", 15, ["Section subtitle", "Main heading", "Description"]],
    [
      "Location & connectivity",
      18,
      [
        "Section subtitle",
        "Main heading",
        "Heading accent",
        "Description",
        "Distance qualifier",
        "Distance notice",
      ],
    ],
    [
      "Site visit",
      24,
      [
        "Section subtitle",
        "Main heading",
        "Description",
        "Checklist subtitle",
        "Checklist heading",
      ],
    ],
  ],
};
const heroLabels = ["Hero subtitle", "Hero heading", "Hero introduction"];
const heroKeys: Record<string, string[]> = {
  about: [
    "About Aarvana",
    "Rooted in Nature. Inspired by Possibilities.",
    "A Dehradun-based real estate practice built around a simple idea: nature meets luxury.",
  ],
  contact: [
    "Contact Us",
    "Your Next Chapter Begins Here.",
    "Connect with Aarvana Estates to learn about our projects and request a site visit.",
  ],
  "projects.dharkot-ridge": [
    "Dharkot, Dehradun, Uttarakhand • By Aarvana Estates LLP",
    "A little closer to nature. A world of your own.",
    "Discover Dharkot Ridge, a proposed development of independent three-bedroom villas with private outdoor living, gardens and space to slow down.",
  ],
};
export function copyFieldPresentation(field: CopyField) {
  if (field.key.startsWith("hero.")) {
    const index = heroKeys[field.page]?.indexOf(field.key.slice(5)) ?? -1;
    return {
      group: "Page hero",
      label: heroLabels[index] ?? "Hero text",
      long: index === 2 || field.text.length > 80,
    };
  }
  const number = Number(field.key.slice(field.page.length + 1));
  if (field.key.startsWith(field.page + ".") && Number.isInteger(number)) {
    for (const [group, start, labels] of groups[field.page] ?? []) {
      const label = labels[number - start];
      if (label)
        return {
          group,
          label,
          long: field.text.length > 80 || /description|paragraph|introduction|notice/i.test(label),
        };
    }
  }
  // Stable identifiers, never repeat the full original content as a field label.
  const matched =
    /^(dharkot)\.(feature\.text|feature|note\.text|note|faq|answer|place|distance)\.(.+)$/.exec(
      field.key,
    );
  if (matched) {
    const [, , kind, suffix] = matched;
    const section = kind?.startsWith("feature")
      ? "Project features"
      : kind?.startsWith("note")
        ? "Visit checklist"
        : kind === "faq" || kind === "answer"
          ? "Project questions"
          : "Nearby landmarks";
    const labels: Record<string, string> = {
      feature: "Feature title",
      "feature.text": "Feature description",
      note: "Checklist title",
      "note.text": "Checklist description",
      faq: "Question",
      answer: "Answer",
      place: "Landmark name",
      distance: "Distance",
    };
    const short = suffix?.replace(/\.$/, "").split(/\s+/).slice(0, 5).join(" ") ?? "";
    return {
      group: section,
      label: (labels[kind ?? ""] ?? "Text") + " — " + short,
      long: field.text.length > 80 || kind === "answer" || kind?.endsWith(".text") === true,
    };
  }
  return {
    group: "Other page text",
    label: field.text.length > 80 ? "Paragraph " + field.key : "Text " + field.key,
    long: field.text.length > 80,
  };
}
