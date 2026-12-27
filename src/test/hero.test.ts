import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, resolveHeroVideo, videoUrlSchema } from "@/lib/hero";

describe("home page opening", () => {
  it("shows the photo by default", () => {
    expect(DEFAULT_SETTINGS.heroMode).toBe("photo");
    expect(resolveHeroVideo(DEFAULT_SETTINGS)).toBeNull();
  });

  it("keeps the photo when a video link is saved but photo is chosen", () => {
    expect(resolveHeroVideo({ heroMode: "photo", heroVideoUrl: "https://example.com/v.mp4" })).toBeNull();
  });

  it("plays the video only when video is chosen and a link is saved", () => {
    expect(resolveHeroVideo({ heroMode: "video", heroVideoUrl: "https://example.com/v.mp4" })).toBe(
      "https://example.com/v.mp4",
    );
    expect(resolveHeroVideo({ heroMode: "video", heroVideoUrl: null })).toBeNull();
  });

  it("accepts only secure https video links", () => {
    expect(videoUrlSchema.safeParse("https://example.com/v.mp4").success).toBe(true);
    expect(videoUrlSchema.safeParse("http://example.com/v.mp4").success).toBe(false);
    expect(videoUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
  });
});
