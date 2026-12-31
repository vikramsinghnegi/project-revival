import type { Cms } from "./cms";
import { COMPANY, SITE, DHARKOT_RIDGE } from "./site";

export const company = [
  { label: "Legal name", value: SITE.legalName },
  { label: "LLPIN", value: COMPANY.llpin },
  { label: "Business", value: COMPANY.business },
  { label: "Registered office", value: COMPANY.registeredOffice },
];

// Keep published CMS keys stable while sharing defaults and display order.
export const aboutHero = [
  "About Aarvana",
  "Rooted in Nature. Inspired by Possibilities.",
  "A Dehradun-based real estate practice built around a simple idea: nature meets luxury.",
] as const;
export const aboutFields = {
  "about.0": {
    group: "Who we are",
    label: "Section subtitle",
    text: "Who we are",
  },
  "about.1": {
    group: "Who we are",
    label: "Main heading",
    text: "More than owning a property.",
  },
  "about.2": {
    group: "Who we are",
    label: "Introduction",
    text: "Aarvana Estates is a Dehradun-based real estate practice. We design homes around the landscape, the light and the way people live.",
  },
  "about.3": {
    group: "Who we are",
    label: "Second paragraph",
    text: "At Dharkot Ridge, our proposed villa community brings this idea to life through terraced gardens and walking paths that follow the hillside.",
  },
  "about.15": {
    group: "Who we are",
    label: "Projects button",
    text: "Explore Our Projects",
  },
  "about.16": {
    group: "Featured project",
    label: "Featured project label",
    text: "Featured Project",
  },
  "about.4": {
    group: "Philosophy",
    label: "Section subtitle",
    text: "The Aarvana Philosophy",
  },
  "about.5": {
    group: "Philosophy",
    label: "Main heading",
    text: "A Different Perspective",
  },
  "about.6": {
    group: "Philosophy",
    label: "Heading accent",
    text: "on Living.",
  },
  "about.7": {
    group: "Philosophy",
    label: "Description",
    text: "We believe meaningful spaces connect people with their surroundings, offering a sense of belonging, tranquillity and possibility.",
  },
  "about.17": {
    group: "Philosophy",
    label: "First value title",
    text: "Belonging",
  },
  "about.18": {
    group: "Philosophy",
    label: "First value description",
    text: "Places that connect people with their surroundings, so home feels like part of the landscape.",
  },
  "about.19": {
    group: "Philosophy",
    label: "Second value title",
    text: "Tranquillity",
  },
  "about.20": {
    group: "Philosophy",
    label: "Second value description",
    text: "Space to breathe: quieter mornings, unhurried evenings and time spent outside.",
  },
  "about.21": {
    group: "Philosophy",
    label: "Third value title",
    text: "Possibility",
  },
  "about.22": {
    group: "Philosophy",
    label: "Third value description",
    text: "A setting that reflects your aspirations and the lifestyle you envision.",
  },
  "about.8": {
    group: "Our projects",
    label: "Section subtitle",
    text: "Our projects",
  },
  "about.9": {
    group: "Our projects",
    label: "Main heading",
    text: "Addresses in the Dehradun hills.",
  },
  "about.23": {
    group: "Our projects",
    label: "Dharkot Ridge description",
    text: "At Dharkot Ridge, the concept proposes twelve 200-gaj plots across two terraces, with land-only or three-bedroom villa options. The villa concept includes private plunge pools and gardens, alongside shared walking paths and a landscaped lawn. Plans and specifications remain subject to confirmation, surveys and approvals.",
  },
  "about.10": {
    group: "Our projects",
    label: "Site visit button",
    text: "Schedule a Site Visit",
  },
  "about.11": {
    group: "Company profile",
    label: "Section subtitle",
    text: "The company",
  },
  "about.12": {
    group: "Company profile",
    label: "Company name",
    text: "Aarvana Estates LLP",
  },
  "about.13": {
    group: "Company profile",
    label: "Company description",
    text: "A limited liability partnership based in Dehradun, Uttarakhand.",
  },
  "about.14": {
    group: "Company profile",
    label: "Company records notice",
    text: "Company particulars as listed in public company records.",
  },
};
export function aboutDefault(key: keyof typeof aboutFields, visible: boolean) {
  if (!visible && key === "about.3")
    return "Our projects sit in the hills around Dehradun, Uttarakhand, where forest, terraced gardens and mountain light set the pace of the day.";
  return aboutFields[key].text;
}
export const aboutCopy = [
  ...aboutHero.map((text) => ({ key: "hero." + text, page: "about", text })),
  ...Object.entries(aboutFields).map(([key, field]) => ({
    key,
    page: "about",
    text: field.text,
  })),
];

export function aboutProjects(
  cms: Cms,
  upcoming: ReadonlyArray<{ slug: string; name: string; location: string }>,
) {
  return [
    ...(cms.dharkot.visible
      ? [
          {
            key: "dharkot-ridge",
            name: cms.dharkot.name || DHARKOT_RIDGE.name,
            location: DHARKOT_RIDGE.location,
            slug: null,
          },
        ]
      : []),
    ...upcoming.map((p) => ({ key: p.slug, name: p.name, location: p.location, slug: p.slug })),
  ];
}
