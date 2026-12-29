import { imageUrl } from "./image-url";
import { FALLBACK_PROJECTS, toDetails, type UpcomingProject } from "./projects";
import { createPublicClient } from "./supabase-public.server";

/** Published upcoming projects, in the owner's order. Falls back to the built-in list if the read fails. */
export async function readProjects(): Promise<UpcomingProject[]> {
  const supabasePublic = createPublicClient();
  if (!supabasePublic) return FALLBACK_PROJECTS;

  const { data, error } = await supabasePublic
    .from("projects")
    .select(
      "slug, name, location, status_label, summary, description, details, highlights, image_url",
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .order("slug", { ascending: true })
    .limit(50);
  if (error) {
    console.error("[projects] read failed:", error.message);
    return FALLBACK_PROJECTS;
  }
  return data.map((r) => ({
    slug: r.slug,
    name: r.name,
    location: r.location,
    statusLabel: r.status_label,
    summary: r.summary,
    description: r.description,
    details: toDetails(r.details),
    highlights: r.highlights,
    imageUrl: imageUrl(r.image_url) || null,
  }));
}
