import { z } from "zod";

export type HeroMode = "photo" | "video";

export interface SiteSettings {
  heroMode: HeroMode;
  heroVideoUrl: string | null;
}

export const DEFAULT_SETTINGS: SiteSettings = { heroMode: "photo", heroVideoUrl: null };

export const videoUrlSchema = z
  .string()
  .trim()
  .max(500, "Link must be under 500 characters")
  .regex(/^https:\/\/[^\s"'<>]+$/, "Enter a secure link starting with https://");

/** The home page opens with the photo unless video is chosen and a video link is saved. */
export function resolveHeroVideo(settings: SiteSettings): string | null {
  return settings.heroMode === "video" && settings.heroVideoUrl ? settings.heroVideoUrl : null;
}
