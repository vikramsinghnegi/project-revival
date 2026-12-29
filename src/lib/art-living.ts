import { safeLink, type Block } from "./cms";
import { IMAGES } from "./images";
import { imageUrl } from "./image-url";

export type LivingRow = Pick<Block, "id" | "title" | "image" | "visible" | "link"> & {
  alt: string;
};
export type Living = Omit<Block, "rows"> & {
  kind: "art-living";
  rows: LivingRow[];
  accent: string;
  signature: string;
};
const defaults: Living = {
  id: "art-living",
  kind: "art-living",
  visible: true,
  image: "",
  link: "",
  text: "The Art of Living",
  title: "Beyond the",
  accent: "ordinary.",
  button: "Exceptional places. Extraordinary living.",
  signature: "Aarvana Estates",
  rows: (
    [
      ["Rooted in Nature", IMAGES.valleyView],
      ["Timeless Design", IMAGES.villasGolden],
      ["Elevated Living", IMAGES.livingDoors],
      ["A Lasting Legacy", IMAGES.twilight],
    ] as const
  ).map(([title, img], i) => ({
    title,
    id: "living-" + i,
    image: img.srcSm,
    alt: img.alt,
    visible: true,
    link: "",
  })),
};
export function getLiving(blocks: Block[]): Living {
  const saved = blocks.find((b) => b.kind === "art-living") as Living | undefined;
  return saved && Array.isArray(saved.rows) ? saved : defaults;
}
export function editLiving(blocks: Block[], edit: (v: Living) => Living): Block[] {
  const next = edit(getLiving(blocks));
  return [...blocks.filter((b) => b.kind !== "art-living"), next];
}
export function livingError(v: Living) {
  if (!v.visible) return "";
  for (const [i, row] of v.rows.entries()) {
    if (!row.visible) continue;
    if (!row.title.trim() || !imageUrl(row.image))
      return "The Art of Living — add a title and image to row " + (i + 1) + " or hide it.";
    if (row.link.trim() && !safeLink(row.link.trim()))
      return "The Art of Living — check the link in row " + (i + 1) + ".";
  }
  return "";
}
export function livingOrder(order: string[]) {
  if (order.includes("living")) return order;
  const i = order.includes("about")
    ? order.indexOf("about") + 1
    : Math.max(0, order.indexOf("projects"));
  return [...order.slice(0, i), "living", ...order.slice(i)];
}
