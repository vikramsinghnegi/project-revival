import type { Cms, Page } from "./cms";
import type { UpcomingProject } from "./projects";
import { imageUrl } from "./image-url";
import {
  getRegionalSettings,
  hasRegionalContent,
  regionalPageSlug,
  regionalHero,
} from "./home-growth";
import {
  publishedJournal,
  journalOrigin,
  journalSettings,
  journalUrl,
  journalCover,
  isJournal,
} from "./journal";
import { IMAGES } from "./images";
import { SITE, DHARKOT_RIDGE } from "./site";

export type Policy = {
  title?: string;
  description?: string;
  image?: string;
  noindex?: boolean;
  exclude?: boolean;
  canonicalPath?: string;
  disableLinks?: boolean;
};
export type RedirectRule = { from: string; to: string };
export type SeoConfig = {
  title: string;
  description: string;
  canonical: string;
  image: string;
  noindex: boolean;
  rules?: Record<string, Policy>;
  redirects?: RedirectRule[];
};
export type Destination = { path: string; name: string };
export type Entry = Destination & {
  title: string;
  description: string;
  image: string;
  article: boolean;
  alt: string;
  missingAlt: number;
};
const clean = (v?: string) => v?.replace(/\s+/g, " ").trim() || "";
export function suggest(name: string, summary: string, journal = false) {
  const subject = clean(name) || "Aarvana Estates";
  const text =
    clean(summary) ||
    "Explore " +
      subject +
      " with Aarvana Estates in Dehradun, Uttarakhand. Contact the team for current information.";
  return {
    title: subject + (journal ? " | Aarvana Journal" : " | Aarvana Estates"),
    description: text.length > 160 ? text.slice(0, 157).replace(/\s+\S*$/, "") + "…" : text,
  };
}
export function projectSuggestion(name: string, location: string, summary: string) {
  const place = clean(location);
  return suggest(
    clean(name) + (place && !name.toLowerCase().includes(place.toLowerCase()) ? " – " + place : ""),
    summary,
  );
}
export function pageSuggestion(p: Page) {
  return suggest(
    p.title,
    clean(p.description) || p.blocks.find((b) => b.visible && clean(b.text))?.text || "",
    isJournal(p),
  );
}
export function validPath(s: string) {
  return (
    /^\/(?:[a-z0-9_-]+(?:\/[a-z0-9_-]+)*)?$/i.test(s) &&
    !/^\/(admin|auth|api|_server)(\/|$)/i.test(s)
  );
}
export function validOrigin(s: string) {
  if (!s.trim()) return true;
  try {
    const u = new URL(s);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      u.pathname === "/" &&
      !u.search &&
      !u.hash
    );
  } catch {
    return false;
  }
}
export const originFor = (c: SeoConfig) => journalOrigin(c.canonical);
export function entry(
  path: string,
  name: string,
  title: string,
  description: string,
  image = "",
  alt = "",
  missingAlt = 0,
  article = false,
): Entry {
  return { path, name, title, description, image: imageUrl(image), alt, missingAlt, article };
}
export function pageEntry(p: Page) {
  const journal = isJournal(p);
  const auto = pageSuggestion(p);
  const photos = p.blocks.filter((b) => b.visible && imageUrl(b.image));
  const cover = journal ? journalCover(p) : "";
  return entry(
    journal ? journalUrl(p.slug) : "/pages/" + encodeURIComponent(p.slug),
    p.title,
    clean(p.seoTitle) || auto.title,
    clean(p.seoDescription) || auto.description,
    cover || photos[0]?.image || "",
    cover ? p.journal?.imageAlt || "" : photos[0]?.imageAlt || "",
    photos.filter((b) => !clean(b.imageAlt)).length +
      Number(!!cover && !clean(p.journal?.imageAlt)),
    journal,
  );
}
export function projectEntry(c: Cms, p?: UpcomingProject) {
  const slug = p?.slug || "dharkot-ridge";
  const extra = c.projects[slug];
  const name = p?.name || c.dharkot.name || DHARKOT_RIDGE.name;
  const auto = p
    ? projectSuggestion(name, p.location || "", clean(p.summary) || clean(p.description))
    : {
        title: "Dharkot Ridge – Proposed 3 BHK Villas in Dehradun | Aarvana Estates",
        description:
          "Explore the proposed Dharkot Ridge villas in Dehradun, with private plunge pools, landscaped gardens and hillside views. Request plans or arrange a site visit.",
      };
  return entry(
    "/projects/" + encodeURIComponent(slug),
    name,
    clean(extra?.seoTitle) || auto.title,
    clean(extra?.seoDescription) || auto.description,
    p
      ? p.imageUrl || ""
      : imageUrl(extra?.workspace?.values?.["cover"]) ||
          imageUrl(c.photos[IMAGES.villaPool.src]) ||
          IMAGES.villaPool.src,
    name,
    (extra?.sections || []).filter((b) => b.visible && b.image && !clean(b.imageAlt)).length,
  );
}
export function coreEntries(c: Cms) {
  const photos = c.gallery.filter((i) => i.visible);
  return [
    entry(
      "/",
      "Home",
      clean(c.seo.title) || "Aarvana Estates LLP | Luxury Villas in Dehradun",
      clean(c.seo.description) ||
        "Explore Aarvana Estates in Dehradun, including proposed villas at Dharkot Ridge and updates on Aurelia Villa in Thanno. Plan a visit with our team.",
      imageUrl(c.seo.image) || c.hero.image || IMAGES.villasSunrise.src,
      c.hero.imageAlt || "",
      Number(!!c.hero.image && !c.hero.imageAlt?.trim()),
    ),
    entry(
      "/about",
      "About us",
      "About Aarvana Estates LLP | Real Estate in Dehradun",
      "Meet Aarvana Estates LLP, a Dehradun real estate practice. Discover our approach to hillside homes, gardens and outdoor living in Uttarakhand.",
      IMAGES.valleyView.src,
      IMAGES.valleyView.alt,
    ),
    entry(
      "/gallery",
      "Gallery",
      "Dharkot Ridge Villa Gallery | Aarvana Estates",
      "View architectural illustrations of proposed Dharkot Ridge villas in Dehradun, including interiors, landscaped gardens and outdoor spaces.",
      photos[0]?.src,
      photos[0]?.alt,
      photos.filter((i) => !clean(i.alt)).length,
    ),
    entry(
      "/contact",
      "Contact us",
      "Contact Aarvana Estates | Schedule a Dehradun Site Visit",
      "Contact Aarvana Estates LLP in Dehradun to request project details, ask about available plans or schedule a site visit.",
      IMAGES.gatePeaks.src,
      IMAGES.gatePeaks.alt,
    ),
  ];
}
export function growthEntry(c: Cms) {
  const r = getRegionalSettings(c.homeBlocks),
    hero = regionalHero(r);
  return entry(
    "/pages/" + regionalPageSlug(c.pages),
    "Growth & Connectivity",
    "Dehradun Infrastructure & Connectivity | Aarvana Estates",
    clean(r.text) ||
      "Explore Dehradun transport, airport access, regional developments and official infrastructure updates near Dharkot and Thanno.",
    hero.desktop || IMAGES.entranceRoad.src,
    hero.alt || "",
    Number(!!hero.desktop && !clean(hero.alt)) +
      r.developments.filter((d) => d.visible && d.image && !clean(d.imageAlt)).length,
  );
}
export function blogEntry(c: Cms) {
  return entry(
    "/blog",
    "Journal",
    "Aarvana Journal | Villa Living & Dehradun Perspectives",
    journalSettings(c.pages).introduction ||
      "Explore family homes, local infrastructure and villa design in the Dehradun foothills.",
  );
}
export function catalogue(c: Cms, projects: UpcomingProject[]) {
  const all = coreEntries(c);
  if (c.dharkot.visible) all.push(projectEntry(c));
  for (const p of projects) if (p.slug !== "dharkot-ridge") all.push(projectEntry(c, p));
  if (hasRegionalContent(getRegionalSettings(c.homeBlocks))) all.push(growthEntry(c));
  for (const p of c.pages) if (p.published && !isJournal(p)) all.push(pageEntry(p));
  const posts = publishedJournal(c.pages);
  if (posts.length) all.push(blogEntry(c), ...posts.map(pageEntry));
  return [...new Map(all.map((e) => [e.path, e])).values()];
}
export function resolveSeo(s: SeoConfig, e: Entry) {
  const rule = s.rules?.[e.path] || {};
  const path = rule.canonicalPath && validPath(rule.canonicalPath) ? rule.canonicalPath : e.path;
  const noindex = s.noindex || !!rule.noindex;
  const origin = originFor(s);
  const url = imageUrl(rule.image) || e.image || imageUrl(s.image);
  return {
    ...e,
    title: clean(rule.title) || e.title,
    description: clean(rule.description) || e.description,
    image: url ? new URL(url, origin).href : "",
    alt: rule.image ? "" : e.alt,
    canonical: origin + path,
    noindex,
    included: !noindex && !rule.exclude && path === e.path,
  };
}
export function metadata(c: Cms, e: Entry, page = 1, filtered = false) {
  const m = resolveSeo(c.seo, e);
  const origin = originFor(c.seo);
  const canonical = m.canonical + (page > 1 ? "?page=" + page : "");
  const title = m.title + (page > 1 ? " – Page " + page : "");
  const org = {
    "@type": "Organization",
    "@id": origin + "/#organization",
    name: c.brand.name || SITE.legalName,
    url: origin + "/",
    ...(imageUrl(c.brand.logo) ? { logo: new URL(c.brand.logo, origin).href } : {}),
    ...(c.contact.email ? { email: c.contact.email } : {}),
    telephone: c.contact.phone,
    address: c.contact.address,
    sameAs: c.social
      .filter((v) => v.enabled && /^https:\/\//i.test(v.url) && imageUrl(v.url))
      .map((v) => v.url),
  };
  const crumbs = [
    { name: "Home", item: origin + "/" },
    ...(e.article ? [{ name: "Journal", item: origin + "/blog" }] : []),
    { name: e.name, item: canonical },
  ];
  const graph =
    e.path === "/"
      ? [
          org,
          {
            "@type": "WebSite",
            name: c.brand.name || SITE.legalName,
            url: origin + "/",
            publisher: { "@id": org["@id"] },
          },
        ]
      : [
          {
            "@type": "BreadcrumbList",
            itemListElement: crumbs.map((v, i) => ({ "@type": "ListItem", position: i + 1, ...v })),
          },
        ];
  return {
    title,
    description: m.description,
    canonical,
    image: m.image,
    alt: m.alt,
    article: e.article,
    noindex: m.noindex || filtered,
    json: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(
      /</g,
      "\\u003c",
    ),
  };
}
export function seoHead(d?: ReturnType<typeof metadata>) {
  if (!d) return { meta: [{ name: "robots", content: "noindex" }] };
  return {
    meta: [
      { title: d.title },
      { name: "description", content: d.description },
      { property: "og:title", content: d.title },
      { property: "og:description", content: d.description },
      { property: "og:url", content: d.canonical },
      { property: "og:type", content: d.article ? "article" : "website" },
      { name: "twitter:card", content: d.image ? "summary_large_image" : "summary" },
      ...(d.image
        ? [
            { property: "og:image", content: d.image },
            ...(d.alt ? [{ property: "og:image:alt", content: d.alt }] : []),
          ]
        : []),
      ...(d.noindex ? [{ name: "robots", content: "noindex, follow" }] : []),
    ],
    links: [{ rel: "canonical", href: d.canonical }],
    scripts: [{ type: "application/ld+json", children: d.json }],
  };
}

export function relatedLinks(c: Cms, projects: UpcomingProject[], path: string): Destination[] {
  if (c.seo.rules?.[path]?.disableLinks) return [];
  const region = getRegionalSettings(c.homeBlocks);
  const targets: Destination[] = [];
  const list = [
    ...(c.dharkot.visible
      ? [{ slug: "dharkot-ridge", name: c.dharkot.name || DHARKOT_RIDGE.name }]
      : []),
    ...projects,
  ];
  const matching = (slug: string, text: string) =>
    slug
      .split("-")
      .some(
        (k) =>
          k.length >= 4 &&
          !["villa", "villas", "project", "homes", "house", "estates"].includes(k) &&
          text.includes(k),
      );
  if (path.startsWith("/projects/")) {
    const slug = path.slice(10);
    if (!list.some((p) => p.slug === slug)) return [];
    for (const p of publishedJournal(c.pages))
      if (matching(slug, p.slug)) targets.push({ name: p.title, path: journalUrl(p.slug) });
  } else {
    const p = c.pages.find(
      (p) => p.published && (isJournal(p) ? journalUrl(p.slug) : "/pages/" + p.slug) === path,
    );
    if (!p || /privacy|terms-and-conditions|disclaimer|cookie-policy/.test(path)) return [];
    const text = (p.title + " " + p.slug + " " + p.description).toLowerCase();
    for (const item of list)
      if (matching(item.slug, text))
        targets.push({ path: "/projects/" + item.slug, name: item.name });
    if (!targets.length && c.dharkot.visible && /villa|pool|garden|terrace/.test(text))
      targets.push({ path: DHARKOT_RIDGE.to, name: c.dharkot.name || DHARKOT_RIDGE.name });
    if (
      hasRegionalContent(region) &&
      /airport|region|access|travel|connectivity|road|railway|location/.test(text)
    )
      targets.push({ path: "/pages/" + regionalPageSlug(c.pages), name: "Growth & Connectivity" });
    if (/visit|enquiry|contact/.test(text))
      targets.push({ path: "/contact", name: "Schedule a site visit" });
  }
  return targets
    .filter((t) => t.path !== path && validPath(t.path) && !c.seo.rules?.[t.path]?.noindex)
    .slice(0, 3);
}

export function checkSeo(s: SeoConfig, entries: Entry[]) {
  const paths = new Set(entries.map((e) => e.path));
  const errors: string[] = [];
  if (!validOrigin(s.canonical))
    errors.push("Enter an HTTPS domain without a page path or leave the domain blank.");
  if (s.image && !imageUrl(s.image)) errors.push("Check the default social image URL.");
  for (const [path, r] of Object.entries(s.rules || {})) {
    if (!paths.has(path)) continue;
    if (r.image && !imageUrl(r.image)) errors.push("Check social image for " + path);
    const to = r.canonicalPath;
    if (
      to &&
      to !== path &&
      (!validPath(to) || !paths.has(to) || s.rules?.[to]?.noindex || s.rules?.[to]?.canonicalPath)
    )
      errors.push("Choose an indexable, original canonical page for " + path);
  }
  const sources = new Set<string>();
  for (const { from, to } of s.redirects || []) {
    if (
      !/^\/(projects|pages|blog)\/[a-z0-9-]+$/.test(from) ||
      sources.has(from) ||
      paths.has(from) ||
      !paths.has(to) ||
      !validPath(to)
    )
      errors.push(
        "Redirects need a unique retired URL and a published destination. Check " +
          (from || "the empty rule") +
          ".",
      );
    sources.add(from);
  }
  return errors;
}

export function auditLinks(c: Cms, entries: Entry[]) {
  const paths = new Set(entries.map((e) => e.path));
  const links = [...c.navigation, ...c.footerLinks].filter((v) => v.enabled).map((v) => v.url);
  const blocks = [
    ...c.homeBlocks,
    ...c.pages.filter((p) => p.published).flatMap((p) => p.blocks),
    ...Object.values(c.projects).flatMap((p) => p.sections || []),
  ];
  links.push(
    c.hero.buttonUrl,
    c.hero.secondaryUrl,
    c.header.url,
    ...blocks.filter((b) => b.visible).map((b) => b.link),
  );
  return [
    ...new Set(
      links
        .filter(Boolean)
        .map((v) => v.split(/[?#]/)[0]?.replace(/\/$/, "") || "/")
        .filter((v) => validPath(v) && !paths.has(v)),
    ),
  ];
}

export function sitemapImages(c: Cms, e: Entry) {
  const images: string[] = [];
  if (e.path === "/gallery") images.push(...c.gallery.filter((i) => i.visible).map((i) => i.src));
  else if (e.path === "/") images.push(c.hero.image || IMAGES.villasSunrise.src);
  else if (e.article || e.path.startsWith("/projects/")) images.push(e.image);
  const origin = originFor(c.seo);
  return [
    ...new Set(
      images
        .map((src) => imageUrl(c.photos[src]) || imageUrl(src))
        .filter(Boolean)
        .map((src) => new URL(src, origin).href),
    ),
  ].slice(0, 1000);
}
