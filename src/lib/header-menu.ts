export type MenuEntry = { label: string; url: string; enabled: boolean };

// Only count usable destinations. A CMS page may also be listed manually.
export function menuEntries(items: MenuEntry[], valid: (url: string) => string) {
  const seen = new Set<string>();
  return items.filter(({ label, url, enabled }) => {
    if (!enabled || !label?.trim() || !url || (url !== "@projects" && !valid(url))) return false;
    const key = url.length > 1 ? url.replace(/\/$/, "") : url;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Reserve the Projects dropdown and move lower-priority links into More first.
export function overflowLinks(
  urls: string[],
  widths: number[],
  room: number,
  gap: number,
  more: number,
) {
  let total = widths.reduce((s, w) => s + w, 0) + gap * Math.max(0, urls.length - 1);
  if (total <= room || !room) return [];
  total += more + gap;
  const priority = (url: string) => {
    if (url === "/") return 4;
    if (url === "/contact") return 3;
    if (["/about", "/gallery", "/pages/regional-developments"].includes(url)) return 2;
    return 1;
  };
  const candidates = urls
    .map((url, i) => ({ url, i }))
    .filter((item) => item.url !== "@projects")
    .sort((a, b) => priority(a.url) - priority(b.url) || b.i - a.i);
  const hidden: string[] = [];
  for (const { url, i } of candidates) {
    if (total <= room) break;
    hidden.push(url);
    total -= (widths[i] ?? 0) + gap;
  }
  return hidden;
}
