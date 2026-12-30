import { imageUrl } from "./image-url";

type Visual = { src: string; srcSm: string; alt: string };

export function dharkotMedia(values: Record<string, string> = {}) {
  function visual(key: string, fallback: Visual) {
    const src = imageUrl(values[key]);
    return {
      src: src || fallback.src,
      srcSm: src || fallback.srcSm,
      alt: values[key + "Alt"]?.trim() || fallback.alt,
      visible: values[key + "Hidden"] !== "yes",
    };
  }
  const position = values["coverPosition"] || "center";
  return {
    mobile: imageUrl(values["mobileCover"]),
    shade: Math.min(75, Math.max(0, Number(values["coverShade"]) || 0)) / 100,
    position: ["left", "right", "top", "bottom"].includes(position) ? position : "center",
    map: (fallback: Visual) => visual("mapImage", fallback),
    entrance: (fallback: Visual) => visual("entranceImage", fallback),
  };
}
