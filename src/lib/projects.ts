import { z } from "zod";
import { imageUrl as resolveImage } from "./image-url";

export type ProjectDetail = { label: string; value: string };

export interface UpcomingProject {
  slug: string;
  name: string;
  location: string;
  statusLabel: string;
  summary: string;
  description: string;
  details: ProjectDetail[];
  highlights: string[];
  imageUrl: string | null;
}

export const RESERVED_SLUGS = ["dharkot-ridge"] as const;

/** Shown if the saved projects cannot be read, so the menu never loses Aurelia. */
export const FALLBACK_PROJECTS: UpcomingProject[] = [
  {
    slug: "aurelia-villa-thanno",
    name: "Aurelia Villa – Thanno",
    location: "Thanno",
    statusLabel: "Details to be announced",
    summary: "Discover the project in Thanno.",
    description:
      "Discover Aurelia Villa – Thanno. Contact Aarvana Estates for further information and project updates.",
    details: [
      { label: "Location", value: "Thanno" },
      { label: "Project visuals", value: "To be announced" },
      { label: "Configuration & areas", value: "To be announced" },
      { label: "Amenities & plot details", value: "To be announced" },
      { label: "Pricing & availability", value: "On enquiry" },
    ],
    highlights: [],
    imageUrl: null,
  },
];

/** "Aurelia Villa – Thanno" -> "aurelia-villa-thanno" */
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/** Splits "Aurelia Villa – Thanno" into a main title and an accent line. */
export function splitTitle(name: string): { main: string; accent: string | null } {
  const parts = name.split(/\s+[–—-]\s+/);
  const main = parts[0]?.trim() ?? name;
  const rest = parts.slice(1).join(" – ").trim();
  return rest ? { main, accent: rest } : { main: name.trim(), accent: null };
}

/** Reads saved detail rows defensively: anything that is not a label/value pair is dropped. */
export function toDetails(value: unknown): ProjectDetail[] {
  if (!Array.isArray(value)) return [];
  const out: ProjectDetail[] = [];
  for (const item of value) {
    if (item && typeof item === "object") {
      const label = (item as Record<string, unknown>)["label"];
      const val = (item as Record<string, unknown>)["value"];
      if (typeof label === "string" && typeof val === "string" && label.trim() && val.trim()) {
        out.push({ label: label.trim(), value: val.trim() });
      }
    }
  }
  return out;
}

export function formatDetailLines(details: ProjectDetail[]): string {
  return details.map((d) => `${d.label}: ${d.value}`).join("\n");
}

function lines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

const MAX_ROWS = 12;

export const projectFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter the project name")
    .max(80, "Name must be under 80 characters"),
  location: z
    .string()
    .trim()
    .min(2, "Enter the location")
    .max(80, "Location must be under 80 characters"),
  statusLabel: z.string().trim().max(60, "Status must be under 60 characters"),
  summary: z.string().trim().max(200, "Summary must be under 200 characters"),
  description: z.string().trim().max(3000, "Description must be under 3000 characters"),
  detailsText: z.string(),
  highlightsText: z.string(),
  imageUrl: z.string().trim().max(500, "Link must be under 500 characters"),
  isPublished: z.boolean(),
});

export type ProjectForm = z.infer<typeof projectFormSchema>;
export type ProjectFormErrors = Partial<Record<keyof ProjectForm, string>>;

export interface ProjectRowInput {
  slug: string;
  name: string;
  location: string;
  status_label: string;
  summary: string;
  description: string;
  details: ProjectDetail[];
  highlights: string[];
  image_url: string | null;
  is_published: boolean;
}

export type ProjectFormResult =
  { ok: true; row: ProjectRowInput } | { ok: false; errors: ProjectFormErrors };

/** Turns the admin form into a row to save. The web address comes from the project name. */
export function buildProjectRow(form: ProjectForm): ProjectFormResult {
  const errors: ProjectFormErrors = {};
  const parsed = projectFormSchema.safeParse(form);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ProjectForm | undefined;
      if (key) errors[key] ??= issue.message;
    }
    return { ok: false, errors };
  }
  const f = parsed.data;

  const slug = slugify(f.name);
  if (!slug) errors.name = "Use letters or numbers in the project name";
  else if (RESERVED_SLUGS.some((r) => r === slug))
    errors.name = "Dharkot Ridge already has its own page";

  const details: ProjectDetail[] = [];
  for (const line of lines(f.detailsText)) {
    const i = line.indexOf(":");
    const label = i > 0 ? line.slice(0, i).trim() : "";
    const value = i > 0 ? line.slice(i + 1).trim() : "";
    if (!label || !value) {
      errors.detailsText = `Write each detail as "Label: value" — check "${line.slice(0, 40)}"`;
      break;
    }
    if (label.length > 40 || value.length > 80) {
      errors.detailsText = `"${label.slice(0, 40)}" is too long. Keep labels under 40 and values under 80 characters.`;
      break;
    }
    details.push({ label, value });
  }
  if (!errors.detailsText && details.length > MAX_ROWS)
    errors.detailsText = `Add up to ${MAX_ROWS} details`;

  const highlights = lines(f.highlightsText);
  if (highlights.length > MAX_ROWS) errors.highlightsText = `Add up to ${MAX_ROWS} highlights`;
  else if (highlights.some((h) => h.length > 140))
    errors.highlightsText = "Keep each highlight under 140 characters";

  let imageUrl: string | null = null;
  if (f.imageUrl) {
    imageUrl = resolveImage(f.imageUrl) || null;
    if (!imageUrl) errors.imageUrl = "Enter a direct HTTPS image URL or a site image path";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    row: {
      slug,
      name: f.name,
      location: f.location,
      status_label: f.statusLabel || "Details to be announced",
      summary: f.summary,
      description: f.description,
      details,
      highlights,
      image_url: imageUrl,
      is_published: f.isPublished,
    },
  };
}
