import { imageUrl } from "./image-url";
import { FALLBACK_PROJECTS, toDetails, type UpcomingProject } from "./projects";
import { createPublicClient } from "./supabase-public.server";

/** Published upcoming projects, in the owner's order. Falls back to the built-in list if the read fails. */
export async function readProjects(strict = false): Promise<UpcomingProject[]> {
  const supabasePublic = createPublicClient();
  if (!supabasePublic) return FALLBACK_PROJECTS;

  const projects: UpcomingProject[] = [];
  const batch = 50;
  for (let start = 0; ; start += batch) {
    const { data, error } = await supabasePublic
      .from("projects")
      .select(
        "slug, name, location, status_label, summary, description, details, highlights, image_url",
      )
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .order("slug", { ascending: true })
      .range(start, start + batch - 1);
    if (error) {
      if (strict) throw new Error("Project catalogue unavailable");
      console.error("[projects] read failed:", error.message);
      return FALLBACK_PROJECTS;
    }
    projects.push(
      ...data.map((r) => ({
        slug: r.slug,
        name: r.name,
        location: r.location,
        statusLabel: r.status_label,
        summary: r.summary,
        description: r.description,
        details: toDetails(r.details),
        highlights: r.highlights,
        imageUrl: imageUrl(r.image_url) || null,
      })),
    );
    if (data.length < batch) return projects;
  }
}
