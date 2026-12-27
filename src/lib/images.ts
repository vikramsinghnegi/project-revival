/* Photo catalogue. Every image is a supplied Dharkot Ridge concept visual (artist impression). */
import villasSunriseFull from "@/assets/villas-sunrise.webp.asset.json";
import villasSunriseSm from "@/assets/villas-sunrise-sm.webp.asset.json";
import twilightFull from "@/assets/twilight.webp.asset.json";
import twilightSm from "@/assets/twilight-sm.webp.asset.json";
import gatePeaksFull from "@/assets/gate-peaks.webp.asset.json";
import gatePeaksSm from "@/assets/gate-peaks-sm.webp.asset.json";
import entranceRoadFull from "@/assets/entrance-road.webp.asset.json";
import entranceRoadSm from "@/assets/entrance-road-sm.webp.asset.json";
import entranceAerialFull from "@/assets/entrance-aerial.webp.asset.json";
import entranceAerialSm from "@/assets/entrance-aerial-sm.webp.asset.json";
import masterplanAerialFull from "@/assets/masterplan-aerial.webp.asset.json";
import masterplanAerialSm from "@/assets/masterplan-aerial-sm.webp.asset.json";
import masterplanReverseFull from "@/assets/masterplan-reverse.webp.asset.json";
import masterplanReverseSm from "@/assets/masterplan-reverse-sm.webp.asset.json";
import valleyViewFull from "@/assets/valley-view.webp.asset.json";
import valleyViewSm from "@/assets/valley-view-sm.webp.asset.json";
import stoneWalkwayFull from "@/assets/stone-walkway.webp.asset.json";
import stoneWalkwaySm from "@/assets/stone-walkway-sm.webp.asset.json";
import gardenPathFull from "@/assets/garden-path.webp.asset.json";
import gardenPathSm from "@/assets/garden-path-sm.webp.asset.json";
import gardenPathVillasFull from "@/assets/garden-path-villas.webp.asset.json";
import gardenPathVillasSm from "@/assets/garden-path-villas-sm.webp.asset.json";
import picnicFull from "@/assets/picnic.webp.asset.json";
import picnicSm from "@/assets/picnic-sm.webp.asset.json";
import hammockFull from "@/assets/hammock.webp.asset.json";
import hammockSm from "@/assets/hammock-sm.webp.asset.json";
import monsoonFull from "@/assets/monsoon.webp.asset.json";
import monsoonSm from "@/assets/monsoon-sm.webp.asset.json";
import villaPoolFull from "@/assets/villa-pool.webp.asset.json";
import villaPoolSm from "@/assets/villa-pool-sm.webp.asset.json";
import villasGoldenFull from "@/assets/villas-golden.webp.asset.json";
import villasGoldenSm from "@/assets/villas-golden-sm.webp.asset.json";
import poolsideMistFull from "@/assets/poolside-mist.webp.asset.json";
import poolsideMistSm from "@/assets/poolside-mist-sm.webp.asset.json";
import masterSuiteFull from "@/assets/master-suite.webp.asset.json";
import masterSuiteSm from "@/assets/master-suite-sm.webp.asset.json";
import livingDoorsFull from "@/assets/living-doors.webp.asset.json";
import livingDoorsSm from "@/assets/living-doors-sm.webp.asset.json";
import balconyDawnFull from "@/assets/balcony-dawn.webp.asset.json";
import balconyDawnSm from "@/assets/balcony-dawn-sm.webp.asset.json";
import firesideFull from "@/assets/fireside.webp.asset.json";
import firesideSm from "@/assets/fireside-sm.webp.asset.json";
import mapFull from "@/assets/connectivity-map.webp.asset.json";
import mapSm from "@/assets/connectivity-map-sm.webp.asset.json";
import logoAsset from "@/assets/aarvana-logo.png.asset.json";
import emblemAsset from "@/assets/aarvana-emblem.png.asset.json";

export const GALLERY_THEMES = ["Closer to Nature", "Refined Living", "Peaceful Surroundings"] as const;
export type GalleryTheme = (typeof GALLERY_THEMES)[number];

export interface SiteImage {
  src: string;
  srcSm: string;
  alt: string;
  title: string;
  theme: GalleryTheme;
}

export const IMAGES = {
  villasSunrise: { src: villasSunriseFull.url, srcSm: villasSunriseSm.url, alt: "Pine-framed view over proposed stone and timber villas stepping down a forested hillside at sunrise", title: "Villas at sunrise", theme: "Peaceful Surroundings" },
  twilight: { src: twilightFull.url, srcSm: twilightSm.url, alt: "Proposed villas glowing at twilight above layered Himalayan valleys", title: "Twilight above the valley", theme: "Peaceful Surroundings" },
  gatePeaks: { src: gatePeaksFull.url, srcSm: gatePeaksSm.url, alt: "Stone gatehouse and paved arrival court with distant snow peaks", title: "The gate and the peaks", theme: "Peaceful Surroundings" },
  entranceRoad: { src: entranceRoadFull.url, srcSm: entranceRoadSm.url, alt: "Approach road curving past the proposed estate entrance among pines", title: "Approach road and entrance", theme: "Peaceful Surroundings" },
  entranceAerial: { src: entranceAerialFull.url, srcSm: entranceAerialSm.url, alt: "Aerial view of the proposed gated entrance, parking and retaining walls on the ridge", title: "Arrival on the ridge", theme: "Peaceful Surroundings" },
  masterplanAerial: { src: masterplanAerialFull.url, srcSm: masterplanAerialSm.url, alt: "Conceptual aerial view of villas with private pools, central lawn and loop road", title: "Conceptual aerial view", theme: "Peaceful Surroundings" },
  masterplanReverse: { src: masterplanReverseFull.url, srcSm: masterplanReverseSm.url, alt: "Conceptual aerial view of the estate from the road side at dusk", title: "The estate at dusk", theme: "Peaceful Surroundings" },
  valleyView: { src: valleyViewFull.url, srcSm: valleyViewSm.url, alt: "Himalayan valley and snow peaks framed by tall pines", title: "Pine-framed valley", theme: "Closer to Nature" },
  stoneWalkway: { src: stoneWalkwayFull.url, srcSm: stoneWalkwaySm.url, alt: "Stone walkway with lanterns curving through pines above the valley", title: "The stone walkway", theme: "Closer to Nature" },
  gardenPath: { src: gardenPathFull.url, srcSm: gardenPathSm.url, alt: "Stepping-stone garden path through flowering shrubs at golden hour", title: "Golden-hour garden path", theme: "Closer to Nature" },
  gardenPathVillas: { src: gardenPathVillasFull.url, srcSm: gardenPathVillasSm.url, alt: "Garden path between hillside villas with a plunge pool and mountain view", title: "Between the villas", theme: "Closer to Nature" },
  picnic: { src: picnicFull.url, srcSm: picnicSm.url, alt: "Picnic blanket and basket on a lawn in front of proposed villas at sunset", title: "Garden picnic", theme: "Closer to Nature" },
  hammock: { src: hammockFull.url, srcSm: hammockSm.url, alt: "Hammock strung between pines with villas and pools beyond", title: "An unhurried afternoon", theme: "Closer to Nature" },
  monsoon: { src: monsoonFull.url, srcSm: monsoonSm.url, alt: "Proposed villas among misty pines on a rain-washed evening", title: "Monsoon mist", theme: "Closer to Nature" },
  villaPool: { src: villaPoolFull.url, srcSm: villaPoolSm.url, alt: "Proposed independent stone villa with a private pool and garden", title: "Villa and private pool", theme: "Refined Living" },
  villasGolden: { src: villasGoldenFull.url, srcSm: villasGoldenSm.url, alt: "Row of proposed villas with private pools in warm evening light", title: "Villas in golden light", theme: "Refined Living" },
  poolsideMist: { src: poolsideMistFull.url, srcSm: poolsideMistSm.url, alt: "Poolside terrace looking over mist-filled Himalayan valleys at sunrise", title: "Poolside at sunrise", theme: "Refined Living" },
  masterSuite: { src: masterSuiteFull.url, srcSm: masterSuiteSm.url, alt: "Proposed master bedroom with timber ceiling and full-height mountain view", title: "Master suite at dawn", theme: "Refined Living" },
  livingDoors: { src: livingDoorsFull.url, srcSm: livingDoorsSm.url, alt: "Proposed living room opening through wide doors to the pool and valley", title: "Light through the doors", theme: "Refined Living" },
  balconyDawn: { src: balconyDawnFull.url, srcSm: balconyDawnSm.url, alt: "Timber balcony with an armchair overlooking the pine valley at dawn", title: "Waking above the pines", theme: "Refined Living" },
  fireside: { src: firesideFull.url, srcSm: firesideSm.url, alt: "Fireside seating and gazebo in the shared garden at blue hour", title: "Fireside garden", theme: "Refined Living" },
} satisfies Record<string, SiteImage>;

export const CONNECTIVITY_MAP = {
  src: mapFull.url,
  srcSm: mapSm.url,
  alt: "Illustrative connectivity diagram showing estimated distances from Dharkot Ridge to nearby landmarks",
};

export const LOGO_URL = logoAsset.url;
export const EMBLEM_URL = emblemAsset.url;

export const GALLERY: SiteImage[] = [
  IMAGES.villasSunrise,
  IMAGES.villaPool,
  IMAGES.valleyView,
  IMAGES.twilight,
  IMAGES.masterSuite,
  IMAGES.gardenPath,
  IMAGES.gatePeaks,
  IMAGES.livingDoors,
  IMAGES.picnic,
  IMAGES.masterplanAerial,
  IMAGES.villasGolden,
  IMAGES.stoneWalkway,
  IMAGES.entranceRoad,
  IMAGES.poolsideMist,
  IMAGES.hammock,
  IMAGES.entranceAerial,
  IMAGES.balconyDawn,
  IMAGES.gardenPathVillas,
  IMAGES.masterplanReverse,
  IMAGES.fireside,
  IMAGES.monsoon,
];
