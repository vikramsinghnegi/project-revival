import type { Media, ProjectExtra } from "./cms";
import type { ProjectForm } from "./projects";
import { workspaceOf, type WorkspaceRow } from "./project-workspace";
import { imageUrl } from "./image-url";

export const aureliaSlug = "aurelia-villa-thanno";
export const aureliaLocation = "Bhogpur • Gadool • Itharna Road • Dehradun";
export const folder = "Aurelia Forest Gold b535ded8";
const fingerprint = "b535ded8cd512c8f44369b17c0d226a5bc07356751546e48bf9984f4acc97e7c";
// Exact ASCII85 JPEG streams from this edition only. Verify the complete file before extraction.
export const pictures = [
  [
    "estate",
    323,
    980221,
    "The hillside estate",
    "Aerial illustration of eight villas, terraced gardens and the shared pool below the entrance road",
  ],
  [
    "living",
    981167,
    290108,
    "Living room",
    "Stone hearth and timber seating beside full-height windows overlooking the valley",
  ],
  [
    "dining",
    1271449,
    242277,
    "Kitchen and dining",
    "Timber kitchen island, brass-toned pendants and a dining table beside the windows",
  ],
  [
    "principal",
    1514180,
    255997,
    "Principal bedroom",
    "Carved timber headboard and sliding doors opening onto a private balcony",
  ],
  [
    "queen",
    1770352,
    289648,
    "Queen room",
    "Queen bed with a carved headboard and window seating among the trees",
  ],
  ["twin", 2060175, 258756, "Twin room", "Twin beds and a writing desk beside a woodland view"],
  [
    "play",
    2319436,
    414731,
    "Play garden",
    "Swings and a slide in a garden edged with flowers and natural stone",
  ],
  [
    "pool",
    2734342,
    293063,
    "Poolside dining",
    "Sheltered open-air restaurant beside the shared infinity pool at sunset",
  ],
  [
    "bath",
    3028097,
    257060,
    "Bathroom finishes",
    "Stone basin on a floating timber vanity beside a glass shower",
  ],
] as const;
type Assets = Record<(typeof pictures)[number][0] | "brochure", string>;
export function assets(media: Media[]): Assets | null {
  const result = {} as Assets;
  for (const key of [...pictures.map((p) => p[0]), "brochure" as const]) {
    const item = media.find(
      (i) => i.folder === folder && i.name === (key === "brochure" ? "aurelia.pdf" : key + ".jpg"),
    );
    if (!item || !imageUrl(item.url)) return null;
    result[key] = item.url;
  }
  return result;
}
export function decode85(input: Uint8Array) {
  const bytes: number[] = [];
  let n = 0,
    count = 0;
  function emit(size: number) {
    for (let shift = 24; shift >= 32 - 8 * size; shift -= 8) bytes.push((n >>> shift) & 255);
    n = 0;
    count = 0;
  }
  for (const b of input) {
    if (b === 126) break;
    if (b <= 32) continue;
    if (b === 122 && count === 0) {
      emit(4);
      continue;
    }
    if (b < 33 || b > 117) throw Error("Invalid image stream.");
    n = n * 85 + b - 33;
    if (++count === 5) emit(4);
  }
  if (count) {
    for (let i = count; i < 5; i++) n = n * 85 + 84;
    emit(count - 1);
  }
  return new Uint8Array(bytes);
}
export async function extract(file: File) {
  if (file.size > 6000000 || !globalThis.crypto?.subtle)
    throw Error("Use the original Forest Gold PDF on HTTPS or localhost.");
  const buf = await file.arrayBuffer();
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", buf)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  if (hash !== fingerprint)
    throw Error("Select the original eight-page Aurelia Forest Gold PDF. No files uploaded.");
  return [
    ...pictures.map(
      ([key, start, len]) =>
        new File([decode85(new Uint8Array(buf, start, len))], key + ".jpg", { type: "image/jpeg" }),
    ),
    new File([buf], "aurelia.pdf", { type: "application/pdf" }),
  ];
}
export function listing(old: ProjectForm, a: Assets): ProjectForm {
  return {
    ...old,
    name: "Aurelia Villas",
    location: aureliaLocation,
    statusLabel: "Proposed development",
    imageUrl: a.estate,
    summary:
      "Eight independent 3BHK villas step down a hillside in Dehradun. Private balconies look towards the valley, and a winding garden path connects the homes.",
    highlightsText: [
      "Eight independent three-bedroom homes",
      "Private balconies and planted terraces",
      "Shared infinity pool overlooking the valley",
      "Sheltered open-air restaurant",
      "Children’s play garden with swings and a slide",
      "Gated arrival with covered parking and electric buggy paths",
    ].join("\n"),
    description:
      "At Aurelia, the path from the entrance winds between planted terraces and leads to the pool and restaurant. The proposed homes open towards the hills, with tall windows in the living room and a private balcony off the principal bedroom.\n\nRequest the latest plans and specifications from Aarvana Estates LLP before arranging a visit.",
    detailsText: [
      "Location: " + aureliaLocation,
      "Configuration: 8 independent 3BHK villas",
      "Bedrooms: Principal suite, queen room and twin room",
      "Parking: 8 proposed shared covered spaces at the entrance",
      "Areas & floor plans: Please confirm with Aarvana Estates LLP",
      "Pricing & availability: On enquiry",
    ].join("\n"),
  };
}
export function workspace(extra: ProjectExtra, a: Assets): Partial<ProjectExtra> {
  const w = workspaceOf(extra.workspace);
  function merge(rows: WorkspaceRow[] = [], items: Record<string, string>[]) {
    const additions = items.map((fields, i) => ({
      id: "aurelia-forest-" + i,
      visible: true,
      fields,
    }));
    return [...rows.filter((r) => !additions.some((x) => x.id === r.id)), ...additions];
  }
  const amenities = [
    [
      "Shared infinity pool",
      "Waves",
      "The proposed pool faces the valley and is shared by the eight homes.",
      a.pool,
    ],
    [
      "Open-air restaurant",
      "Home",
      "A sheltered veranda beside the pool takes its design cues from carved timber and traditional hillside homes.",
    ],
    [
      "Children’s play garden",
      "Trees",
      "Swings and a slide sit among flowering borders and natural stone.",
      a.play,
    ],
    [
      "Landscaped terraces",
      "Trees",
      "Illuminated walking paths wind through planted terraces between the villas.",
    ],
    [
      "Gated arrival and parking",
      "Car",
      "Eight covered spaces are proposed in a common parking area at the entrance. Individual allocation is unconfirmed.",
    ],
    [
      "Electric buggy paths",
      "Zap",
      "Low lights mark the proposed routes from the entrance to the homes and shared spaces.",
    ],
  ] as const;
  const questions = [
    [
      "How many homes are proposed?",
      "Eight independent 3BHK villas, each with a principal bedroom, a queen room and a twin room.",
    ],
    [
      "Is the infinity pool private?",
      "The concept shows a shared infinity pool next to the open-air restaurant.",
    ],
    [
      "Where is Aurelia located?",
      aureliaLocation + ". Please request the exact site pin before travelling.",
    ],
    [
      "Are the illustrated finishes included?",
      "The images show a design concept. Confirm the materials, furniture and inclusions with Aarvana Estates LLP.",
    ],
    [
      "How can I get the floor plans, areas and prices?",
      "Use the enquiry form to request current plans, areas, pricing and availability. These are not specified in the concept brochure.",
    ],
  ] as const;
  return {
    brochure: a.brochure,
    seoTitle: "Aurelia Villas | Proposed 3BHK Homes on Itharna Road, Dehradun",
    seoDescription:
      "Explore eight proposed 3BHK villas at Aurelia in Bhogpur, Gadool, Dehradun, with private balconies, landscaped terraces and a shared infinity pool.",
    workspace: {
      ...w,
      hidden: w.hidden.filter(
        (k) =>
          ![
            "overview",
            "specifications",
            "amenities",
            "gallery",
            "location",
            "brochure",
            "faqs",
          ].includes(k),
      ),
      values: {
        ...w.values,
        propertyType: "Independent hillside villas",
        totalVillas: "8",
        overviewText:
          "Aurelia is a proposed hillside community by Aarvana Estates LLP. A winding garden path connects eight homes, with greenery between the terraces and private balconies facing the valley. The shared infinity pool and open-air restaurant sit together at the heart of the estate.\n\nInside, a stone hearth anchors the living room. A kitchen island opens towards the dining table, while window seats and a writing desk offer quieter places to read or work.",
        locationDescription:
          aureliaLocation +
          ". The concept shows a gated entrance, covered parking and paths for walking and electric buggies. Contact the team for directions.",
        brochureDescription:
          "Aurelia by Aarvana Estates LLP • Eight-page concept brochure. All views and interiors are artist’s impressions. Final plans, finishes, amenities and inclusions are subject to confirmation.",
      },
      specs: {
        ...w.specs,
        bhk: "3BHK",
        bedrooms: "Principal suite, queen room and twin room",
        balconies: "Private balconies facing the valley",
        kitchen: "Island, timber cabinetry, stone surfaces and brass-toned pendants",
        windows: "Tall glazing with views of the trees and valley",
        doors: "Sliding doors to the principal bedroom balcony",
        parking: "8 proposed covered spaces in a common entrance area",
        pricingNote: "On enquiry",
      },
      rows: {
        ...w.rows,
        customSpecs: merge(w.rows.customSpecs, [
          { title: "Living room", value: "Stone hearth, carved timber and natural fabrics" },
          {
            title: "Bathroom concept",
            value: "Textured stone, natural basin, floating timber vanity and glass shower",
          },
          {
            title: "Illustrated palette",
            value:
              "Warm stone, natural timber, garden green and brass tones. Finishes and furniture subject to confirmation.",
          },
        ]),
        amenities: merge(
          w.rows.amenities,
          amenities.map(([title, icon, description, image]) => ({
            title,
            icon,
            description,
            image: image || "",
          })),
        ),
        gallery: merge(
          w.rows.gallery,
          pictures.map(([key, , , title, alt]) => ({
            title,
            image: a[key],
            alt,
            description: "Artist’s impression • Proposed development",
          })),
        ),
        faqs: merge(
          w.rows.faqs,
          questions.map(([title, description]) => ({ title, description })),
        ),
      },
    },
  };
}
