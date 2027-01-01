import { coverKeys } from "./gallery-cover";
import type { JournalMetadata } from "./journal";
import { workspaceImages, type ProjectWorkspace } from "./project-workspace";
import type { ImageDisclosureOverride } from "./image-disclosure";
import type { RegionalDevelopment } from "./home-growth";
import { imageUrl } from "./image-url";
import { GALLERY, IMAGES, LOGO_URL, EMBLEM_URL, GALLERY_THEMES } from "./images";
import { SITE, COMPANY, DISCLAIMER } from "./site";
export type LinkItem = { label: string; url: string; enabled: boolean };
export type GalleryItem = {
  id: string;
  title: string;
  alt: string;
  src: string;
  srcSm: string;
  theme: string;
  visible: boolean;
  project: string;
};
export type FaqItem = { id: string; question: string; answer: string; visible: boolean };
export type Block = {
  imageAlt?: string;
  id: string;
  title: string;
  text: string;
  image: string;
  link: string;
  button: string;
  visible: boolean;
  kind?: "art-living" | "home-faq" | "home-upcoming" | "regional-developments";
  rows?: { image: string }[];
  developments?: RegionalDevelopment[];
  infrastructure?: import("./infrastructure").Timeline;
  homeLimit?: number;
  regionalHero?: { desktop?: string; mobile?: string; position?: string; shade?: number; alt?: string };
  navigation?: boolean;
  faqItems?: FaqItem[];
};
export type Media = {
  id: string;
  path: string;
  url: string;
  name: string;
  type: string;
  bytes: number;
  folder: string;
  created: string;
};
export type Popup = {
  id: string;
  title: string;
  text: string;
  image: string;
  button: string;
  link: string;
  enabled: boolean;
  start: string;
  end: string;
  delay: number;
  page: string;
  frequency: "session" | "always";
  enquiry: boolean;
};
export type Page = {
  journal?: JournalMetadata;
  slug: string;
  title: string;
  description: string;
  published: boolean;
  navigation: boolean;
  blocks: Block[];
  seoTitle: string;
  seoDescription: string;
};
export type Hero = {
  imageAlt?: string;
  image: string;
  mobile: string;
  headline: string;
  accent: string;
  eyebrow: string;
  text: string;
  button: string;
  buttonUrl: string;
  secondary: string;
  secondaryUrl: string;
  slides: string[];
  seconds: number;
  overlay: number;
};
export type ProjectExtra = {
  workspace?: ProjectWorkspace;
  video: string;
  brochure: string;
  map: string;
  logo: string;
  sections: Block[];
  gallery: GalleryItem[];
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
  homePlacement?: "featured" | "upcoming";
  menu: boolean;
  enquiry: boolean;
  disclaimer: string;
};
export const newBlock = (): Block => ({
  id: crypto.randomUUID(),
  title: "",
  text: "",
  image: "",
  link: "",
  button: "",
  visible: true,
});
export const newProjectExtra = (): ProjectExtra => ({
  video: "",
  brochure: "",
  map: "",
  logo: "",
  sections: [],
  gallery: [],
  seoTitle: "",
  seoDescription: "",
  featured: true,
  menu: true,
  enquiry: true,
  disclaimer: DISCLAIMER,
});
export const initialCms = {
  hero: {
    image: IMAGES.villasSunrise.src,
    mobile: "",
    headline: "Exceptional Places.",
    accent: "Meaningful Living.",
    eyebrow: "Aarvana Estates • Dehradun",
    text: "Discover thoughtfully considered spaces where natural beauty meets refined living.",
    button: "Explore Our Projects",
    buttonUrl: "#projects",
    secondary: "Schedule a Site Visit",
    secondaryUrl: "/contact",
    slides: [],
    seconds: 6,
    overlay: 0,
  } as Hero,
  copy: {} as Record<string, string>,
  photos: {} as Record<string, string>,
  homeOrder: [
    "hero",
    "about",
    "projects",
    "upcoming",
    "connectivity",
    "regional",
    "philosophy",
    "lifestyle",
    "faq",
    "enquire",
  ],
  homeHidden: [] as string[],
  homeBlocks: [] as Block[],
  dharkotHidden: [] as string[],
  dharkotOrder: [
    "hero",
    "overview",
    "interiors",
    "lifestyle",
    "masterplan",
    "location",
    "visit",
    "questions",
    "disclaimer",
  ],
  gallery: GALLERY.map((g, i) => ({
    ...g,
    id: "original-" + i,
    visible: true,
    project: "dharkot-ridge",
  })) as GalleryItem[],
  media: [] as Media[],
  navigation: [
    { label: "Home", url: "/", enabled: true },
    { label: "About Us", url: "/about", enabled: true },
    { label: "Projects", url: "@projects", enabled: true },
    { label: "Gallery", url: "/gallery", enabled: true },
    { label: "Contact Us", url: "/contact", enabled: true },
  ] as LinkItem[],
  footerLinks: [
    { label: "Home", url: "/", enabled: true },
    { label: "About Us", url: "/about", enabled: true },
    { label: "Gallery", url: "/gallery", enabled: true },
    { label: "Contact Us", url: "/contact", enabled: true },
  ] as LinkItem[],
  social: [
    { label: "Instagram", url: SITE.instagramUrl, enabled: true },
    ...["Facebook", "LinkedIn", "YouTube", "Pinterest", "X"].map((label) => ({
      label,
      url: "",
      enabled: false,
    })),
  ] as LinkItem[],
  contact: {
    phone: SITE.whatsappDisplay,
    whatsapp: SITE.whatsappNumber,
    email: "",
    region: SITE.region,
    address: COMPANY.registeredOffice,
    hours: "",
    map: "",
  },
  brand: {
    name: "Aarvana Estates LLP",
    wordmark: "AARVANA",
    tagline: SITE.tagline,
    logo: LOGO_URL,
    emblem: EMBLEM_URL,
    footerLogoHeight: 144,
    headerLogoHeight: 48,
    footerLogoIvory: false,
    headerFullLogo: true,
    primary: "",
    background: "",
    gold: "",
    favicon: "",
    imageDisclosureVisible: true,
    imageDisclosureText: "",
    imageDisclosures: {} as Record<string, ImageDisclosureOverride>,
  },
  header: { button: "Enquire Now", url: "/contact", sticky: true, hideThemeToggle: false },
  footer: {
    description: SITE.tagline,
    disclaimer: DISCLAIMER,
    copyright: "",
    showProjects: true,
    showContact: true,
  },
  whatsapp: {
    enabled: false,
    number: SITE.whatsappNumber,
    message: "Hello Aarvana Estates, I would like to know more.",
    position: "right",
    color: "#128c7e",
    tooltip: "Chat with Aarvana",
    alwaysShowTooltip: false,
    page: "",
  },
  popups: [] as Popup[],
  pages: [] as Page[],
  projects: {} as Record<string, ProjectExtra>,
  dharkot: {
    name: "Dharkot Ridge",
    visible: true,
    featured: true,
    menu: true,
    enquiry: true,
  },
  seo: { title: "", description: "", image: "", canonical: "", noindex: false } as import("./seo").SeoConfig,
  settings: { announcement: "", maintenance: false },
};
export type Cms = typeof initialCms;
export const galleryThemes = GALLERY_THEMES;
export function safeLink(value: string): string {
  if (/^\/(?![\/\\])[^\s]*$/.test(value) || /^#[\w-]+$/.test(value)) return value;
  try {
    const u = new URL(value);
    if (["https:", "mailto:", "tel:"].includes(u.protocol)) return value;
  } catch {}
  return "";
}
export const safeImage = imageUrl;
export function mergeCms(rows: { key: string; data: unknown }[]): Cms {
  const out = { ...initialCms };
  for (const row of rows) {
    if (!Object.hasOwn(initialCms, row.key) || row.key === "media") continue;
    const key = row.key as keyof Cms;
    const fallback = initialCms[key];
    const data = row.data;
    if (Array.isArray(fallback)) {
      if (Array.isArray(data)) Object.assign(out, { [key]: data });
    } else if (data && typeof data === "object" && !Array.isArray(data))
      Object.assign(out, { [key]: { ...fallback, ...data } });
  }
  return out;
}

/** Validate image URL syntax on publish, while leaving draft text and unrelated records intact. */
export function invalidCmsImages<K extends keyof Cms>(key: K, data: Cms[K]): boolean {
  const value = data as Cms[keyof Cms];
  const blockImages = (blocks: Block[]) => blocks.map((b) => b.image);
  let urls: unknown[] = [];
  switch (key) {
    case "hero": {
      const h = value as Hero;
      urls = [h.image, h.mobile, ...(h.slides ?? [])];
      break;
    }
    case "photos":
      urls = Object.entries(value).filter(([key]) => key !== coverKeys.position && key !== coverKeys.shade).map(([, url]) => url);
      break;
    case "homeBlocks":
      urls = (value as Block[]).flatMap((b) => [
        b.image,
        ...(b.kind === "regional-developments" ? [b.regionalHero?.desktop, b.regionalHero?.mobile] : []),
        ...(b.kind === "art-living" && Array.isArray(b.rows) ? b.rows.map(r=>r.image) : []),
        ...(b.developments ?? []).map((d) => d.image),
      ]);
      break;
    case "pages":
      urls = (value as Page[]).flatMap((p) => [...blockImages(p.blocks ?? []), p.journal?.image]);
      break;
    case "gallery":
      urls = (value as GalleryItem[]).flatMap((g) => [g.src, g.srcSm]);
      break;
    case "popups":
      urls = (value as Popup[]).map((p) => p.image);
      break;
    case "projects":
      urls = Object.values(value as Cms["projects"]).flatMap((p) => [
        p.logo,
        ...workspaceImages(p.workspace),
        ...blockImages(p.sections ?? []),
      ]);
      break;
    case "seo":
      urls = [(value as Cms["seo"]).image];
      break;
    case "brand": {
      const b = value as Cms["brand"];
      urls = [b.logo, b.emblem, b.favicon];
      break;
    }
  }
  return urls.some((url) => typeof url === "string" && url.trim() && !safeImage(url));
}
