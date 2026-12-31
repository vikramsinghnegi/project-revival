import { imageUrl } from "./image-url";

export const phases = [
  "Open",
  "Under construction",
  "Proposed",
  "Upcoming",
  "Completed",
  "On hold",
] as const;
export type Update = {
  id: string;
  visible: boolean;
  title: string;
  caption: string;
  status: (typeof phases)[number];
  date: string;
  description: string;
  image: string;
  alt: string;
  source: string;
  linkText: string;
};
export type Timeline = {
  enabled: boolean;
  followScroll: boolean;
  eyebrow: string;
  heading: string;
  accent: string;
  intro: string;
  note: string;
  items: Update[];
};
export function newUpdate(id = crypto.randomUUID() as string): Update {
  return {
    id,
    visible: false,
    title: "",
    caption: "",
    status: "Upcoming",
    date: "",
    description: "",
    image: "",
    alt: "",
    source: "",
    linkText: "View official update",
  };
}
function seed(
  id: string,
  title: string,
  caption: string,
  status: Update["status"],
  date: string,
  description: string,
  alt: string,
  prid: string,
): Update {
  return {
    ...newUpdate(id),
    visible: true,
    title,
    caption,
    status,
    date,
    description,
    alt,
    image: "/aarvana-infrastructure/" + id + ".webp",
    source: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=" + prid + "&lang=2&reg=48",
    linkText: "View PIB update",
  };
}
export function defaultTimeline(enabled = true): Timeline {
  return {
    enabled,
    followScroll: true,
    eyebrow: "Regional infrastructure",
    heading: "Better Connected.",
    accent: "Greater Possibilities.",
    intro: "Road and rail projects shaping access to Dehradun and the surrounding hills.",
    note: "Dates refer to openings or official reports. Images are illustrative.",
    items: [
      seed(
        "corridor",
        "Delhi–Dehradun Economic Corridor",
        "Delhi–Dehradun",
        "Open",
        "2026-04-14",
        "The 213 km corridor connects Delhi and Dehradun. The local drive from Dehradun to Dharkot is separate.",
        "Illustration of an elevated expressway winding through forested hills",
        "2272639",
      ),
      seed(
        "airport-road",
        "Bhaniyawala–Jolly Grant–Rishikesh",
        "Jolly Grant airport road",
        "Under construction",
        "2026-07-07",
        "NHAI is widening about 20 km of NH 7 to four or six lanes along the route serving Jolly Grant Airport and Rishikesh.",
        "Illustration of highway improvements near the Himalayan foothills",
        "2282251",
      ),
      seed(
        "railway",
        "Rishikesh–Karnaprayag Railway",
        "Rishikesh–Karnaprayag",
        "Under construction",
        "2026-11-27",
        "Railway crews connected the two sections of the 6.59 km Tunnel 14 in Rudraprayag district. The line remains under construction.",
        "Illustration of a railway bridge and tunnel in the hills",
        "2342624",
      ),
    ],
  };
}
export function updateError(item: Update) {
  if (!item.title.trim() || !item.description.trim())
    return "Enter a project name and description.";
  if (!phases.includes(item.status)) return "Choose a status.";
  const d = new Date(item.date + "T00:00:00Z");
  if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== item.date)
    return "Choose a valid report or opening date.";
  if (!imageUrl(item.image) || !item.alt.trim()) return "Choose an image and enter alt text.";
  if (!/^https:\/\//i.test(item.source) || !imageUrl(item.source))
    return "Enter an HTTPS source link.";
  return "";
}
export function timelineError(t?: Timeline) {
  if (!t?.enabled) return "";
  if (!t.heading.trim()) return "Enter an infrastructure heading.";
  const seen = new Set<string>();
  for (const [i, item] of t.items.entries()) {
    if (!item.id || seen.has(item.id)) return "Infrastructure updates need unique IDs.";
    seen.add(item.id);
    if (!item.visible) continue;
    const error = updateError(item);
    if (error) return "Infrastructure update " + (i + 1) + " · " + error;
  }
  return "";
}
export function activeUpdates(t: Timeline) {
  return t.enabled && Array.isArray(t.items)
    ? t.items.filter((i) => i.visible && !updateError(i))
    : [];
}
