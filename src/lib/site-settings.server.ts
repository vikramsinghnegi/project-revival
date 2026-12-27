import { DEFAULT_SETTINGS, type SiteSettings } from "./hero";
import { createPublicClient } from "./supabase-public.server";

export async function readSiteSettings(): Promise<SiteSettings> {
  const supabasePublic = createPublicClient();
  if (!supabasePublic) return DEFAULT_SETTINGS;

  const { data, error } = await supabasePublic
    .from("site_settings")
    .select("hero_mode, hero_video_url")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("[site-settings] read failed:", error.message);
    return DEFAULT_SETTINGS;
  }
  return {
    heroMode: data.hero_mode === "video" ? "video" : "photo",
    heroVideoUrl: data.hero_video_url,
  };
}
