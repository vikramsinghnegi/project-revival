import { imageUrl } from "./image-url";

export const coverKeys = {
  desktop: "gallery-cover-desktop",
  mobile: "gallery-cover-mobile",
  position: "gallery-cover-position",
  shade: "gallery-cover-darkness",
} as const;

export const positions = ["center", "top", "bottom", "left", "right"];
export function galleryCover(photos: Record<string, string>) {
  const desktop = imageUrl(photos[coverKeys.desktop]);
  const mobile = imageUrl(photos[coverKeys.mobile]);
  const position = photos[coverKeys.position] || "center";
  const shade = Number(photos[coverKeys.shade] || "55");
  return {
    desktop: desktop || mobile,
    mobile: mobile || desktop,
    position: positions.includes(position) ? position : "center",
    shade: Number.isFinite(shade) ? Math.min(90, Math.max(0, shade)) : 55,
  };
}
export function resetCover(photos: Record<string, string>) {
  const next = { ...photos };
  for (const key of Object.values(coverKeys)) delete next[key];
  return next;
}
