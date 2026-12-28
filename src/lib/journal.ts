import type { Page, Block } from "./cms";
import { IMAGES } from "./images";
import { imageUrl } from "./image-url";

export type JournalSource = { label: string; url: string };
export type JournalMetadata = {
  kind: "article" | "settings";
  category?: string;
  author?: string;
  date?: string;
  image?: string;
  imageAlt?: string;
  featured?: boolean;
  sources?: JournalSource[];
  footer?: boolean;
  heading?: string;
  introduction?: string;
  categories?: string[];
};
export const journalSettingsSlug = "aarvana-journal-settings";
export const journalCategories = [
  "Villa Living",
  "Location & Connectivity",
  "Weather & Seasons",
  "Air Quality & Environment",
  "Family Living",
  "Culture & Spirituality",
  "Architecture & Interiors",
  "Nature & Outdoor Living",
  "Property Guide",
  "Aarvana & Regional Perspectives",
];
export const journalSlug = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
export const isJournal = (p: Page) =>
  p.journal?.kind === "article" || p.journal?.kind === "settings";
export const journalArticles = (pages: Page[]) =>
  pages.filter((p) => p.journal?.kind === "article");
export const publishedJournal = (pages: Page[]) =>
  journalArticles(pages)
    .filter((p) => p.published && !!p.title.trim())
    .sort(
      (a, b) =>
        Number(!!b.journal?.featured) - Number(!!a.journal?.featured) ||
        (b.journal?.date ?? "").localeCompare(a.journal?.date ?? "") ||
        a.title.localeCompare(b.title),
    );
export const defaultJournalSettings = (): Page => ({
  slug: journalSettingsSlug,
  title: "Aarvana Journal settings",
  description: "",
  published: true,
  navigation: false,
  blocks: [],
  seoTitle: "",
  seoDescription: "",
  journal: {
    kind: "settings",
    footer: true,
    heading: "Perspectives on Refined Living.",
    introduction:
      "Discover architecture, nature, real estate and the evolving Himalayan lifestyle.",
    categories: [...journalCategories],
  },
});
export function journalSettings(pages: Page[]) {
  const defaults = defaultJournalSettings().journal!;
  return { ...defaults, ...pages.find((p) => p.journal?.kind === "settings")?.journal };
}
export function newJournalArticle(slug: string, category: string): Page {
  return {
    slug,
    title: "",
    description: "",
    published: false,
    navigation: false,
    blocks: [],
    seoTitle: "",
    seoDescription: "",
    journal: {
      kind: "article",
      category,
      author: "Aarvana Estates",
      date: "",
      image: "",
      imageAlt: "",
      featured: false,
      sources: [],
    },
  };
}
export function journalBlock(id: string, title = "", text = ""): Block {
  return { id, title, text, image: "", link: "", button: "", visible: true };
}
export const journalBody = (p: Page) =>
  p.blocks.filter((b) => b.visible && (b.title.trim() || b.text.trim()));
export const journalWords = (p: Page) =>
  [p.description, ...journalBody(p).map((b) => b.text)]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
export const journalMinutes = (p: Page) => Math.max(1, Math.ceil(journalWords(p) / 220));
export const journalCover = (p: Page) => imageUrl(p.journal?.image);
export const journalDate = (value?: string) =>
  value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
    ? new Date(value + "T00:00:00Z").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";
export const journalSources = (p: Page) =>
  (p.journal?.sources ?? []).filter((s) => s.label.trim() && /^https:\/\//i.test(imageUrl(s.url)));
export function journalUrl(slug: string) {
  return "/blog/" + encodeURIComponent(slug);
}
export function journalOrigin(canonical?: string) {
  try {
    const u = new URL(canonical || "");
    if (u.protocol === "https:" && !u.username && !u.password) return u.origin;
  } catch {}
  return "https://dharkot-dream-estates.lovable.app";
}
export function journalSearch(pages: Page[], q: string, category: string) {
  const query = q.trim().toLowerCase();
  return publishedJournal(pages).filter(
    (p) =>
      (!category || p.journal?.category === category) &&
      (!query ||
        [
          p.title,
          p.description,
          p.journal?.category,
          ...journalBody(p).map((b) => b.title + " " + b.text),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query)),
  );
}
export function journalError(pages: Page[]) {
  const entries = journalArticles(pages);
  const slugs = new Set<string>();
  for (const p of pages) {
    if (!p.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || slugs.has(p.slug))
      return "All page and article URL slugs must be unique, lower-case and hyphenated.";
    slugs.add(p.slug);
  }
  for (const p of entries) {
    if (!p.published) continue;
    if (
      !p.title.trim() ||
      !p.description.trim() ||
      !p.journal?.category?.trim() ||
      !journalBody(p).some((b) => b.text.trim())
    )
      return "Complete title, summary, category and body for every article marked for publication.";
    if (
      p.blocks.some((b) => b.image?.trim() && !imageUrl(b.image)) ||
      (p.journal.image?.trim() && !imageUrl(p.journal.image))
    )
      return "Use a valid HTTPS or site image path.";
    if (
      (p.journal.sources ?? []).some(
        (s) => !s.label.trim() || !/^https:\/\//i.test(imageUrl(s.url)),
      )
    )
      return "Each reference needs a label and valid HTTPS URL.";
  }
  if (new TextEncoder().encode(JSON.stringify(pages)).length > 1_800_000)
    return "The existing CMS page storage limit is nearly reached. Reduce content size before saving.";
  return "";
}
export const journalImage = (key: keyof typeof IMAGES) => IMAGES[key];
