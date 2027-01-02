import { dharkotHash, aureliaHash, type Scan } from "./brochure-reader";
import { workspaceOf, type WorkspaceRow } from "./project-workspace";
import type { ProjectExtra } from "./cms";
import type { ProjectForm } from "./projects";
import { projectSuggestion } from "./seo";
export type Picked = {
  key: string;
  label: string;
  value: string;
  checked: boolean;
  old: string;
};
export type Use =
  "Skip" | "Gallery" | "Cover" | "Master plan" | "Floor plan" | "Logo";
export type Choice = { use: Use; title: string; url: string; page: number };
export const labels: Record<string, string> = {
  name: "Project name",
  location: "Location",
  summary: "Summary",
  description: "Description",
  highlightsText: "Highlights · one per line",
  detailsText: "Details · Label: value",
  overviewText: "Overview",
  totalVillas: "Total villas",
  propertyType: "Property type",
  bhk: "Configuration",
  plotArea: "Plot area",
  builtUpArea: "Built-up area",
  carpetArea: "Carpet area",
  bedrooms: "Bedrooms",
  parking: "Parking",
  pool: "Private pool",
  kitchen: "Kitchen",
  balconies: "Balconies",
  locationDescription: "Location",
  amenities: "Amenities · one per line",
  faqs: "FAQs · Question | Answer",
  seoTitle: "SEO title",
  seoDescription: "SEO description",
  heroTitle: "Dharkot hero title",
  heroLocation: "Hero location",
  heroSummary: "Hero summary",
  brochureDescription: "Brochure description",
};
const specs = [
  "bhk",
  "plotArea",
  "carpetArea",
  "builtUpArea",
  "parking",
  "kitchen",
  "pool",
  "bedrooms",
  "balconies",
];
export function suggestions(
  scan: Scan,
  name: string,
  slug: string,
  form?: ProjectForm,
  extra?: ProjectExtra,
) {
  const source = scan.pages.join("\n"),
    lines = source
      .split(/\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  const read = (key: string) =>
    lines
      .map(
        (l) =>
          l.match(new RegExp("^(?:" + key + ")\\s*[:–-]\\s*(.+)$", "i"))?.[1],
      )
      .find(Boolean)
      ?.trim() || "";
  const match = (re: RegExp) => source.match(re)?.[1] || "";
  const overview =
    scan.pages
      .map(
        (p) =>
          p
            .replace(/\s+/g, " ")
            .match(/(?:^|[.!?] )([A-Z][^.!?]{40,300}[.!?])/)?.[1],
      )
      .find(Boolean) || "";
  const amenities = lines.flatMap((l, i) =>
    /^amenities:?$/i.test(l)
      ? lines
          .slice(i + 1, i + 12)
          .filter((x) => /^[•✓–-]/.test(x))
          .map((x) => x.slice(1).trim())
      : [],
  );
  const faq = lines.flatMap((l, i) =>
    l.endsWith("?") && lines[i + 1] ? [l + " | " + lines[i + 1]] : [],
  );
  const fields: Record<string, string> = {
    name:
      read("project(?: name)?") ||
      name ||
      lines.find(
        (x) =>
          x.length >= 3 &&
          x.length < 75 &&
          !/estates llp|brochure|www\./i.test(x),
      ) ||
      "",
    location: read("location|address|site address"),
    summary: read("summary|introduction") || overview,
    description: read("description|overview") || overview,
    bhk: read("bhk|configuration") || match(/\b(\d(?:\.5)?\s*BHK)\b/i),
    totalVillas:
      read("total villas|number of villas") ||
      match(
        /\b(\d{1,4})\s+(?:independent |private |luxury |\d\s*BHK )*villas\b/i,
      ),
    propertyType: read("property type|project type"),
    plotArea: read("plot (?:area|size)"),
    builtUpArea: read("built[ -]up area"),
    carpetArea: read("carpet area"),
    bedrooms: read("bedrooms"),
    parking: read("parking"),
    kitchen: read("kitchen"),
    pool: read("private pool"),
    balconies: read("balconies"),
    amenities: [
      read("amenities|facilities")
        .split(/[,;•]/)
        .map((x) => x.trim()),
      amenities,
    ]
      .flat()
      .filter(Boolean)
      .join("\n"),
    faqs: faq.join("\n"),
  };
  if (scan.hash === dharkotHash)
    Object.assign(fields, {
      name: "Dharkot Ridge",
      location: "Dharkot, Dehradun, Uttarakhand",
      summary:
        "Twelve proposed hillside plots across two terraces, with a choice of land only or a three-bedroom villa with a private plunge pool.",
      description:
        "Six plots sit on each terrace. The land-only option includes pedestrian access and excludes house and pool construction. The alternative proposes a 3BHK villa with a plunge pool, garden and outdoor seating on the same plot. Shared parking near the uphill gate connects to the terraces by central stairs.",
      bhk: "3BHK (villa option)",
      totalVillas: "12 proposed under Option B",
      propertyType: "Land only or independent pool villa",
      plotArea: "200 gaj (1,800 sq. ft.) per plot",
      bedrooms: "One guest bedroom below, primary and twin rooms upstairs",
      balconies: "Primary and twin bedroom balconies",
      parking: "Shared parking beside the uphill gate",
      pool: "Proposed 14 × 8 ft plunge pool under Option B only",
      kitchen: "L-shaped kitchen beside the dining area",
      amenities:
        "Shared lawn\nTerrace walks\nGarden loop and gazebo\nPerimeter path with seating\nShared uphill parking",
      faqs: "What does land only include? | A numbered plot with pedestrian access. House and pool construction are excluded.\nHow large is each proposed plot? | 200 gaj, or 1,800 sq. ft.\nDoes each plot have a driveway? | The concept shows shared uphill parking and pedestrian entrances.",
    });
  if (scan.hash === aureliaHash)
    Object.assign(fields, {
      name: "Aurelia Villas",
      location: "Bhogpur • Gadool • Itharna Road • Dehradun",
      totalVillas: "8",
      bhk: "3BHK",
      propertyType: "Independent hillside villas",
      summary:
        "Eight proposed 3BHK villas step down the hillside, connected by a winding garden path.",
      description:
        "Private balconies face the valley. Planted terraces separate the homes, with a proposed shared infinity pool and open-air restaurant in the grounds.",
      bedrooms: "Principal, queen and twin bedrooms",
      parking: "Eight proposed covered spaces at the entrance",
      amenities:
        "Shared infinity pool\nOpen-air restaurant\nPlay garden\nPlanted terraces\nElectric buggy pathways",
      faqs: "Is the infinity pool private? | The proposed infinity pool is shared by the estate.",
    });
  const s = projectSuggestion(
    fields["name"] || name,
    fields["location"] || "",
    fields["summary"] || "",
  );
  Object.assign(fields, {
    overviewText: fields["description"],
    heroLocation: fields["location"],
    heroTitle: fields["name"],
    heroSummary: fields["summary"],
    locationDescription: fields["location"],
    highlightsText: fields["amenities"],
    seoTitle: s.title,
    seoDescription: s.description,
    brochureDescription: fields["summary"],
    detailsText: ["propertyType", "bhk", "totalVillas", "plotArea", "parking"]
      .filter((k) => fields[k] && fields[k]!.length <= 80)
      .map((k) => labels[k] + ": " + fields[k])
      .join("\n"),
  });
  const w = workspaceOf(extra?.workspace);
  const keys = form
    ? [
        "name",
        "location",
        "summary",
        "description",
        "detailsText",
        "highlightsText",
      ]
    : [
        "overviewText",
        "propertyType",
        "totalVillas",
        ...specs,
        "amenities",
        "locationDescription",
        "faqs",
        "brochureDescription",
        "seoTitle",
        "seoDescription",
        ...(slug === "dharkot-ridge"
          ? ["heroTitle", "heroLocation", "heroSummary"]
          : []),
      ];
  return keys.map((key) => {
    const value = (fields[key] || "").slice(
      0,
      (
        { name: 80, location: 80, summary: 200, description: 3000 } as Record<
          string,
          number
        >
      )[key] ?? 4000,
    );
    const old = String(
      form
        ? form[key as keyof ProjectForm]
        : key === "seoTitle" || key === "seoDescription"
          ? extra?.[key] || ""
          : w.specs[key] || w.values[key] || "",
    );
    return { key, label: labels[key]!, value, old, checked: !!value && !old };
  });
}
export function selected(fields: Picked[]) {
  return Object.fromEntries(
    fields
      .filter((f) => f.checked && f.value.trim())
      .map((f) => [f.key, f.value.trim()]),
  );
}
export function fillWorkspace(
  extra: ProjectExtra,
  fields: Picked[],
  assets: Choice[],
  pdf: string,
) {
  const w = workspaceOf(extra.workspace);
  w.values = { ...w.values };
  w.specs = { ...w.specs };
  w.rows = { ...w.rows };
  const out: Partial<ProjectExtra> = { workspace: w };
  if (pdf) out.brochure = pdf;
  function add(
    kind: "gallery" | "floorPlans" | "amenities" | "faqs",
    values: Record<string, string>,
  ) {
    const rows = w.rows[kind] || [];
    if (
      !values["title"] ||
      rows.some((r) =>
        values["image"]
          ? r.fields["image"] === values["image"]
          : r.fields["title"]?.toLowerCase() === values["title"]?.toLowerCase(),
      )
    )
      return;
    const row: WorkspaceRow = {
      id: crypto.randomUUID(),
      visible: true,
      fields: values,
    };
    w.rows[kind] = [...rows, row];
  }
  for (const [k, v] of Object.entries(selected(fields))) {
    if (k === "seoTitle" || k === "seoDescription") out[k] = v;
    else if (k === "amenities" || k === "faqs") {
      for (const line of v.split("\n")) {
        const [title, ...parts] = line.split("|");
        const description = parts.join("|").trim();
        if (k === "amenities" || description)
          add(k, { title: title!.trim(), description });
      }
    } else if (specs.includes(k)) w.specs[k] = v;
    else w.values[k] = v;
  }
  for (const { use, url, title, page } of assets) {
    if (!url) continue;
    if (use === "Logo") out.logo = url;
    if (use === "Cover") w.values["cover"] = url;
    if (use === "Master plan") {
      w.values["masterImage"] = url;
      if (!w.values["masterDescription"])
        w.values["masterDescription"] =
          title + " • Illustrative concept, subject to confirmation.";
    }
    if (use === "Gallery" || use === "Floor plan")
      add(use === "Gallery" ? "gallery" : "floorPlans", {
        title,
        image: url,
        alt: title,
        description: "Brochure • Page " + page,
      });
  }
  return out;
}
