/** Public images may be on the same site (including Lovable's asset paths) or HTTPS.
 * Never render executable, insecure or protocol-relative URLs. No server-side URL fetching.
 */
export function imageUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (!url || /[\s\\<>"'\u0000-\u001f\u007f]/.test(url)) return "";
  if (/^\/(?![\/\\])/.test(url)) return url;
  if (!/^https:\/\//i.test(url)) return "";
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" && parsed.hostname && !parsed.username && !parsed.password)
      return url;
  } catch {}
  return "";
}

/** Use a single source for an uploaded image, not a fabricated responsive srcset. */
export function imageSrcSet(src: string, small: string, largeWidth = 1672) {
  return src && small && src !== small && !src.includes(",") && !small.includes(",")
    ? `${small} 960w, ${src} ${largeWidth}w`
    : undefined;
}
