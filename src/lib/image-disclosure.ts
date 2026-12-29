import { ARTIST_LABEL } from "./site";

export type ImageDisclosureOverride = { visible?: boolean; text?: string };
export type ImageDisclosureSettings = {
  imageDisclosureVisible?: boolean;
  imageDisclosureText?: string;
  imageDisclosures?: Record<string, ImageDisclosureOverride>;
};

/** Exact resolved image URL; legacy page-specific labels remain the default. */
export function imageDisclosure(
  settings: ImageDisclosureSettings | undefined,
  source?: string,
  fallback = ARTIST_LABEL,
): string | null {
  const override =
    source && settings?.imageDisclosures && Object.hasOwn(settings.imageDisclosures, source)
      ? settings.imageDisclosures[source]
      : undefined;
  if ((override?.visible ?? settings?.imageDisclosureVisible ?? true) === false) return null;
  const text = override?.text?.trim() || settings?.imageDisclosureText?.trim() || fallback.trim();
  return text || ARTIST_LABEL;
}
