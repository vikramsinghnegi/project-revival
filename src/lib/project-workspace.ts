import { imageUrl } from "./image-url";

export const projectTabs = [
  ["overview", "Overview"],
  ["specifications", "Specifications"],
  ["floorPlans", "Floor plans"],
  ["amenities", "Amenities"],
  ["masterPlan", "Master plan"],
  ["availability", "Availability"],
  ["gallery", "Gallery"],
  ["virtualTour", "Virtual tour"],
  ["location", "Location"],
  ["progress", "Construction progress"],
  ["brochure", "Brochure"],
  ["faqs", "FAQs"],
] as const;
export type ProjectTab = (typeof projectTabs)[number][0];
export const tabLabel = (tab: ProjectTab) => projectTabs.find(([key]) => key === tab)?.[1] ?? tab;
export const specGroups = [
  [
    "Property area",
    [
      ["plotArea", "Plot area"],
      ["builtUpArea", "Built-up area"],
      ["carpetArea", "Carpet area"],
    ],
  ],
  [
    "Configuration",
    [
      ["bhk", "BHK"],
      ["bedrooms", "Bedrooms"],
      ["bathrooms", "Bathrooms"],
      ["balconies", "Balconies"],
    ],
  ],
  [
    "Construction",
    [
      ["floors", "Number of floors"],
      ["architecture", "Architecture"],
      ["structure", "Structure"],
    ],
  ],
  [
    "Interiors",
    [
      ["flooring", "Flooring"],
      ["kitchen", "Kitchen"],
      ["doors", "Doors"],
      ["windows", "Windows"],
    ],
  ],
  [
    "Outdoor",
    [
      ["garden", "Private garden"],
      ["pool", "Private pool"],
      ["terrace", "Terrace"],
    ],
  ],
  [
    "Facilities",
    [
      ["parking", "Parking"],
      ["water", "Water supply"],
      ["electricity", "Electricity"],
    ],
  ],
  [
    "Ownership",
    [
      ["ownership", "Ownership type"],
      ["approvals", "Applicable approvals"],
    ],
  ],
  [
    "Pricing",
    [
      ["startingPrice", "Starting price"],
      ["pricingNote", "Pricing / price on request"],
    ],
  ],
  [
    "Possession",
    [
      ["possession", "Expected possession"],
      ["constructionStatus", "Construction status"],
    ],
  ],
] as const;
export type RowKind =
  | "customSpecs"
  | "floorPlans"
  | "amenities"
  | "masterPlan"
  | "availability"
  | "gallery"
  | "location"
  | "progress"
  | "faqs";
export type WorkspaceRow = { id: string; visible: boolean; fields: Record<string, string> };
export type ProjectWorkspace = {
  order: ProjectTab[];
  hidden: ProjectTab[];
  values: Record<string, string>;
  specs: Record<string, string>;
  rows: Partial<Record<RowKind, WorkspaceRow[]>>;
};
export const newWorkspace = (): ProjectWorkspace => ({
  order: projectTabs.map(([key]) => key),
  hidden: [],
  values: {},
  specs: {},
  rows: {},
});
export const newWorkspaceRow = (): WorkspaceRow => ({
  id: crypto.randomUUID(),
  visible: true,
  fields: {},
});
export function workspaceOf(workspace?: ProjectWorkspace): ProjectWorkspace {
  return {
    ...newWorkspace(),
    ...workspace,
    order: [...new Set([...(workspace?.order ?? []), ...projectTabs.map(([key]) => key)])].filter(
      (key) => projectTabs.some(([k]) => k === key),
    ),
    hidden: (workspace?.hidden ?? []).filter((key) => projectTabs.some(([k]) => k === key)),
    values: workspace?.values ?? {},
    specs: workspace?.specs ?? {},
    rows: workspace?.rows ?? {},
  };
}
export function workspaceMove<T>(items: T[], index: number, delta: number): T[] {
  const next = index + delta;
  if (next < 0 || next >= items.length || index < 0 || index >= items.length) return items;
  const copy = [...items];
  [copy[index], copy[next]] = [copy[next]!, copy[index]!];
  return copy;
}
export type WorkspaceField = {
  key: string;
  label: string;
  type?: "textarea" | "image" | "date" | "status" | "icon" | "number";
};
const text = (key: string, label: string, type?: WorkspaceField["type"]): WorkspaceField => ({
  key,
  label,
  ...(type ? { type } : {}),
});
export const rowFields: Record<RowKind, WorkspaceField[]> = {
  customSpecs: [text("title", "Specification name"), text("value", "Specification value")],
  floorPlans: [
    text("title", "Floor plan name"),
    text("area", "Area (include unit)"),
    text("image", "Floor plan image", "image"),
    text("description", "Layout description", "textarea"),
  ],
  amenities: [
    text("title", "Amenity name"),
    text("icon", "Icon", "icon"),
    text("description", "Amenity details", "textarea"),
    text("image", "Amenity image (optional)", "image"),
  ],
  masterPlan: [
    text("title", "Villa / marker identification"),
    text("description", "Marker details", "textarea"),
    text("x", "Horizontal position % (optional)", "number"),
    text("y", "Vertical position % (optional)", "number"),
  ],
  availability: [
    text("title", "Villa number / name"),
    text("configuration", "Configuration"),
    text("area", "Area (include unit)"),
    text("status", "Availability", "status"),
    text("price", "Confirmed pricing / on enquiry"),
    text("description", "Additional information", "textarea"),
  ],
  gallery: [
    text("title", "Image title"),
    text("image", "Gallery image", "image"),
    text("alt", "Image alt text"),
    text("description", "Caption (optional)", "textarea"),
  ],
  location: [
    text("title", "Nearby landmark"),
    text("distance", "Verified distance / travel information"),
    text("description", "Connectivity details", "textarea"),
  ],
  progress: [
    text("title", "Update title"),
    text("date", "Update date", "date"),
    text("percent", "Verified progress percentage (optional)", "number"),
    text("description", "Construction update", "textarea"),
    text("image", "Site photograph (optional)", "image"),
  ],
  faqs: [text("title", "Question"), text("description", "Answer", "textarea")],
};
export const availabilityStatuses = [
  "Details to be confirmed",
  "Available",
  "Reserved",
  "Sold",
] as const;
export const amenityIcons = [
  "Check",
  "Home",
  "Trees",
  "Waves",
  "Car",
  "Shield",
  "MapPin",
  "Zap",
  "Droplets",
  "Dumbbell",
] as const;
export function valueText(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}
export function webAsset(value: unknown): string {
  return imageUrl(value);
}
export function httpsLink(value: unknown): string {
  const url = imageUrl(value);
  return /^https:\/\//i.test(url) ? url : "";
}
export function visibleRows(w: ProjectWorkspace, kind: RowKind): WorkspaceRow[] {
  return (w.rows[kind] ?? []).filter((r) => {
    if (!r.visible) return false;
    const f = r.fields ?? {};
    if (!valueText(f["title"])) return false;
    if (kind === "customSpecs") return !!valueText(f["value"]);
    if (kind === "faqs") return !!valueText(f["description"]);
    if (kind === "floorPlans" || kind === "gallery") return !!imageUrl(f["image"]);
    if (kind === "progress")
      return !!valueText(f["date"]) && !!(valueText(f["description"]) || imageUrl(f["image"]));
    if (kind === "availability")
      return (
        !!valueText(f["status"]) &&
        availabilityStatuses.includes(f["status"] as (typeof availabilityStatuses)[number])
      );
    return true;
  });
}
export const dharkotPhotoKeys = [
  "masterplanAerial", "masterplanReverse", "villasSunrise",
  "masterSuite", "livingDoors", "balconyDawn",
  "poolsideMist", "hammock", "picnic", "fireside", "gardenPathVillas",
] as const;

export function workspaceImages(workspace?: ProjectWorkspace): unknown[] {
  if (!workspace) return [];
  return [
    workspace.values?.["cover"],
    workspace.values?.["mobileCover"],
    workspace.values?.["mapImage"],
    workspace.values?.["entranceImage"],
    workspace.values?.["masterImage"],
    ...dharkotPhotoKeys.map(key => workspace.values?.["photo-" + key]),
    ...Object.values(workspace.rows ?? {}).flatMap((rows) =>
      (rows ?? []).map((row) => row.fields?.["image"]),
    ),
  ];
}
export function workspaceInvalidLinks(workspace?: ProjectWorkspace): boolean {
  if (!workspace) return false;
  return ["tourUrl"].some((key) => {
    const val = valueText(workspace.values?.[key]);
    return !!val && !httpsLink(val);
  });
}
export function workspacePercent(value: unknown): number | null {
  if (!valueText(value)) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
}
