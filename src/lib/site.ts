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

export const PROJECTS = [
  {
    id: "dharkot-ridge",
    name: "Dharkot Ridge",
    location: "Dharkot, Dehradun",
    to: "/projects/dharkot-ridge",
  },
  {
    id: "aurelia-villa-thanno",
    name: "Aurelia Villa – Thanno",
    location: "Thanno",
    to: "/projects/aurelia-villa-thanno",
  },
] as const;

export type ProjectId = (typeof PROJECTS)[number]["id"];

export const ARTIST_LABEL = "Artist impression • Proposed development";

export const DISCLAIMER =
  "Proposed development. Visuals are artist impressions. Final layout, areas, amenities, specifications, availability and pricing must be confirmed with Aarvana Estates LLP.";
