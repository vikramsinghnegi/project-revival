export const SITE = {
  name: "Aarvana Estates",
  legalName: "Aarvana Estates LLP",
  tagline: "Nature meets luxury",
  region: "Dehradun, Uttarakhand, India",
  whatsappNumber: "919758088890",
  whatsappDisplay: "+91 97580 88890",
  instagramUrl: "https://www.instagram.com/aarvanaestates/",
  instagramHandle: "@aarvanaestates",
} as const;

/** The flagship project has its own hand-built page; upcoming projects come from the admin panel. */
export const DHARKOT_RIDGE = {
  name: "Dharkot Ridge",
  location: "Dharkot, Dehradun",
  to: "/projects/dharkot-ridge",
} as const;

/** Company particulars from the public company listing; the owner approved showing both. */
export const COMPANY = {
  llpin: "ADD-3061",
  business: "Real estate activities",
  registeredOffice: "253, Kishan Nagar, Kaulagarh Road, Dehradun, Uttarakhand 248001",
} as const;

/** Developer estimates from the supplied connectivity graphic. */
export const DHARKOT_DISTANCES = [
  { id: "mandir", place: "Neem Karoli Baba Mandir", distance: "500 m" },
  { id: "institute", place: "Himalayan Institute", distance: "4 km" },
  { id: "lekhak", place: "Lekhak Gaon", distance: "5 km" },
  { id: "thano", place: "Thano Chowk", distance: "6 km" },
  { id: "airport", place: "Dehradun Airport", distance: "9 km" },
] as const;

export type DistanceId = (typeof DHARKOT_DISTANCES)[number]["id"];

export const ARTIST_LABEL = "Artist impression • Proposed development";

export const DISCLAIMER =
  "Proposed development. Visuals are artist impressions. Final layout, areas, amenities, specifications, availability and pricing must be confirmed with Aarvana Estates LLP.";
