import { useQuery } from "@tanstack/react-query";
import { cmsQuery } from "@/lib/cms.functions";
import { initialCms, safeImage } from "@/lib/cms";
export function useCms() {
  return useQuery(cmsQuery).data ?? initialCms;
}
export function useCopy() {
  const c = useCms();
  return (key: string, original: string) => c.copy[key] ?? original;
}
export function usePhoto() {
  const c = useCms();
  return <T extends { src: string; srcSm: string; alt: string }>(image: T): T => {
    const src = safeImage(c.photos[image.src] ?? "");
    return src ? { ...image, src, srcSm: src } : image;
  };
}
