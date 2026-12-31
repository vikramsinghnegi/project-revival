import { activeUpdates, defaultTimeline, timelineError } from "./infrastructure";
import type { Block, Page, ProjectExtra } from "./cms";
import type { UpcomingProject } from "./projects";
import { imageUrl } from "./image-url";

export const developmentCategories = [
  "Airport & aviation",
  "Road & highway",
  "Hotels & resorts",
  "Residential developments",
  "Tourism infrastructure",
  "Other",
] as const;
export const developmentStatuses = [
  "Details to be confirmed",
  "Proposed",
  "Announced",
  "Under construction",
  "Completed",
] as const;
export type RegionalDevelopment = {
  id: string;
  title: string;
  category: string;
  location: string;
  distance: string;
  status: string;
  summary: string;
  description: string;
  image: string;
  imageAlt: string;
  source: string;
  completion: string;
  visible: boolean;
  featured: boolean;
};
export type UpcomingSettings = Block & { kind: "home-upcoming" };
export type RegionalSettings = Block & {
  kind: "regional-developments";
  developments: RegionalDevelopment[];
  homeLimit: number;
  navigation: boolean;
};
const block = { image: "", link: "", button: "" };
export function getUpcomingSettings(blocks: Block[]): UpcomingSettings {
  return {
    ...block,
    id: "aarvana-home-upcoming",
    title: "Upcoming Projects",
    text: "Discover future addresses from Aarvana Estates.",
    visible: true,
    ...blocks.find((b) => b.kind === "home-upcoming"),
    kind: "home-upcoming",
  };
}
export function getRegionalSettings(blocks: Block[]): RegionalSettings {
  const saved = blocks.find((b) => b.kind === "regional-developments");
  const limit = Number(saved?.homeLimit);
  return {
    ...block,
    id: "aarvana-regional-developments",
    title: "A Region on the Rise.",
    text: "Discover the developments shaping the future of Dehradun.",
    visible: true,
    ...saved,
    kind: "regional-developments",
    developments: Array.isArray(saved?.developments)
      ? saved.developments
          .filter((d) => d && typeof d.id === "string")
          .map((d) => ({ ...blankDevelopment(d.id), ...d }))
      : [],
    homeLimit: Number.isFinite(limit) ? Math.min(12, Math.max(1, Math.floor(limit))) : 4,
    navigation: saved?.navigation === true,
  };
}
function blankDevelopment(id: string): RegionalDevelopment {
  return {
    id,
    title: "",
    category: developmentCategories[0],
    location: "",
    distance: "",
    status: developmentStatuses[0],
    summary: "",
    description: "",
    image: "",
    imageAlt: "",
    source: "",
    completion: "",
    visible: false,
    featured: true,
  };
}
export function newDevelopment(): RegionalDevelopment {
  return blankDevelopment(crypto.randomUUID());
}
export function replaceGrowthBlock(
  blocks: Block[],
  settings: UpcomingSettings | RegionalSettings,
): Block[] {
  if (!blocks.some((b) => b.kind === settings.kind)) return [...blocks, settings];
  return blocks.map((b) => (b.kind === settings.kind ? settings : b));
}
export function isReservedHomeBlock(b: Block) {
  return (
    b.kind === "art-living" ||
    b.kind === "home-faq" ||
    b.kind === "home-upcoming" ||
    b.kind === "regional-developments"
  );
}
export function replaceRegularHomeBlocks(blocks: Block[], regular: Block[]): Block[] {
  return [...blocks.filter(isReservedHomeBlock), ...regular.filter((b) => !isReservedHomeBlock(b))];
}
export function withHomeGrowthOrder(order: string[]): string[] {
  const result = [...order];
  for (const [key, after] of [
    ["upcoming", "projects"],
    ["regional", "connectivity"],
  ] as const) {
    if (!result.includes(key)) {
      const at = result.indexOf(after);
      result.splice(at < 0 ? result.length : at + 1, 0, key);
    }
  }
  return result;
}
export function homepageProjectPlacement(extra?: ProjectExtra): "featured" | "upcoming" | "hidden" {
  if (extra?.featured === false) return "hidden";
  return extra?.homePlacement === "featured" ? "featured" : "upcoming";
}
export function splitHomeProjects(
  projects: UpcomingProject[],
  extras: Record<string, ProjectExtra>,
) {
  return {
    featured: projects.filter((p) => homepageProjectPlacement(extras[p.slug]) === "featured"),
    upcoming: projects.filter((p) => homepageProjectPlacement(extras[p.slug]) === "upcoming"),
  };
}
export function officialSource(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}
export function visibleDevelopments(settings: RegionalSettings, homepage = false) {
  if (!settings.visible) return [];
  return settings.developments
    .filter(
      (d) =>
        d.visible === true &&
        d.title.trim() &&
        d.location.trim() &&
        d.summary.trim() &&
        officialSource(d.source) &&
        (!homepage || d.featured),
    )
    .slice(0, homepage ? settings.homeLimit : undefined);
}
/** Existing custom page slugs always retain priority, even if unpublished. */
export function regionalPageSlug(pages: Page[]) {
  const used = new Set(pages.map((p) => p.slug));
  const base = "regional-developments";
  if (!used.has(base)) return base;
  let i = 1;
  while (used.has("aarvana-" + base + (i > 1 ? "-" + i : ""))) i++;
  return "aarvana-" + base + (i > 1 ? "-" + i : "");
}
export function regionalHero(settings: RegionalSettings) {
  const hero = settings.regionalHero;
  const desktop = imageUrl(hero?.desktop);
  const mobile = imageUrl(hero?.mobile);
  const position = hero?.position || "center";
  return {
    desktop: desktop || mobile,
    mobile: mobile || desktop,
    alt: typeof hero?.alt === "string" ? hero.alt.trim() : "",
    position: ["left", "right", "top", "bottom"].includes(position) ? position : "center",
    shade: Math.max(0, Math.min(75, Number(hero?.shade) || 0)) / 100,
  };
}

export function validateGrowth(upcoming: UpcomingSettings, regional: RegionalSettings) {
  const error = timelineError(regional.infrastructure);
  if (error) return error;
  if (upcoming.visible && !upcoming.title.trim()) return "Enter an Upcoming Projects heading.";
  for (const url of [regional.regionalHero?.desktop, regional.regionalHero?.mobile]) {
    if (url && !imageUrl(url)) return "Choose a valid Growth & Connectivity hero image.";
  }
  if (regional.visible && !regional.title.trim()) return "Enter a Regional Developments heading.";
  if (regional.developments.length > 60) return "Use no more than 60 regional developments.";
  if (new Set(regional.developments.map((d) => d.id)).size !== regional.developments.length)
    return "Development IDs must be unique.";
  for (const d of regional.developments) {
    if (
      d.visible &&
      (!d.title.trim() || !d.location.trim() || !d.summary.trim() || !officialSource(d.source))
    )
      return "Published developments need a name, location, summary and HTTPS source URL.";
    if (d.image.trim() && !imageUrl(d.image))
      return "Use a direct HTTPS link or a site image path for images.";
    if (
      d.title.length > 120 ||
      d.location.length > 120 ||
      d.summary.length > 300 ||
      d.description.length > 2400
    )
      return "Keep names and locations under 120 characters, summaries under 300 and descriptions under 2400.";
    if (
      !developmentCategories.includes(d.category as (typeof developmentCategories)[number]) ||
      !developmentStatuses.includes(d.status as (typeof developmentStatuses)[number])
    )
      return "Choose a development category and status.";
    if (d.source.trim() && !officialSource(d.source)) return "Use a valid HTTPS source URL.";
  }
  return "";
}


export function infrastructureSettings(settings: RegionalSettings) {
  return settings.infrastructure ?? defaultTimeline(visibleDevelopments(settings).length > 0);
}
export function hasRegionalContent(settings: RegionalSettings) {
  return settings.visible && (visibleDevelopments(settings).length > 0 ||
    (!!settings.infrastructure && activeUpdates(settings.infrastructure).length > 0));
}
