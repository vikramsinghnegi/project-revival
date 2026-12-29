import type { LinkItem } from "./cms";

export const socialPlatforms = [
  "Instagram",
  "Facebook",
  "LinkedIn",
  "YouTube",
  "WhatsApp",
  "Pinterest",
  "X",
] as const;

export function socialUrl(value: string): string {
  const raw = value.trim();
  if (!raw || /[\s\\]/.test(raw)) return "";
  const candidate = /^https?:\/\//i.test(raw)
    ? raw.replace(/^http:\/\//i, "https://")
    : /^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?(?:[/?#]|$)/i.test(raw)
      ? "https://" + raw
      : "";
  if (!candidate) return "";
  try {
    const u = new URL(candidate);
    if (u.protocol === "https:" && u.hostname.includes(".") && !u.username && !u.password)
      return u.href;
  } catch {}
  return "";
}

export function socialPlatform(
  label: string,
  url: string,
): (typeof socialPlatforms)[number] | "Other" {
  const name = label.trim().toLowerCase();
  const byName = socialPlatforms.find((p) => p.toLowerCase() === name);
  if (byName) return byName;
  if (name === "twitter") return "X";
  try {
    const host = new URL(url).hostname.toLowerCase();
    const is = (domain: string) => host === domain || host.endsWith("." + domain);
    if (is("instagram.com")) return "Instagram";
    if (is("facebook.com") || is("fb.com")) return "Facebook";
    if (is("linkedin.com")) return "LinkedIn";
    if (is("youtube.com") || is("youtu.be")) return "YouTube";
    if (is("whatsapp.com") || is("wa.me")) return "WhatsApp";
    if (is("pinterest.com") || is("pin.it")) return "Pinterest";
    if (is("x.com") || is("twitter.com")) return "X";
  } catch {}
  return "Other";
}

export function publishedSocial(items: LinkItem[]) {
  return items.flatMap((item) => {
    const url = socialUrl(item.url);
    if (!item.enabled || !url) return [];
    const platform = socialPlatform(item.label, url);
    return [
      {
        url,
        platform,
        label: item.label.trim() || (platform === "Other" ? new URL(url).hostname : platform),
      },
    ];
  });
}

export function contactEmail(value: string): string {
  const email = value.trim().replace(/^mailto:/i, "");
  return /^[^\s@?:#&]+@[^\s@?:#&]+\.[^\s@?:#&]+$/.test(email) ? email : "";
}

export function phoneDigits(value: string): string {
  const input = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(input)) return "";
  const digits = input.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15 ? digits : "";
}

export function telUrl(value: string): string {
  const digits = phoneDigits(value);
  return digits ? "tel:" + (value.trim().startsWith("+") ? "+" : "") + digits : "";
}
