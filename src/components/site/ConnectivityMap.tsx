import { useCopy } from "@/hooks/use-cms";
import {
  GraduationCap,
  House,
  Landmark,
  Plane,
  RotateCcw,
  Signpost,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { DHARKOT_DISTANCES, type DistanceId } from "@/lib/site";
import { cn } from "@/lib/utils";

const W = 1200;
const H = 750;
const HUB = { x: 590, y: 390 };
const CARD_H = 78;

interface Geometry {
  icon: LucideIcon;
  /** Where the road ends and the pin stands. */
  pin: { x: number; y: number };
  /** Top-left corner and width of the label card. */
  card: { x: number; y: number; w: number };
  /** Road from the project to the place. */
  d: string;
}

// Illustrative only: laid out after the supplied connectivity graphic, not to scale.
const GEOMETRY: Record<DistanceId, Geometry> = {
  airport: {
    icon: Plane,
    pin: { x: 789, y: 108 },
    card: { x: 627, y: 14, w: 330 },
    d: "M590 390 C 520 330, 515 235, 600 200 C 680 168, 775 180, 789 108",
  },
  thano: {
    icon: Signpost,
    pin: { x: 1037, y: 235 },
    card: { x: 902, y: 150, w: 276 },
    d: "M590 390 C 660 360, 690 285, 760 272 C 840 256, 930 285, 1037 235",
  },
  institute: {
    icon: GraduationCap,
    pin: { x: 1037, y: 458 },
    card: { x: 880, y: 372, w: 300 },
    d: "M590 390 C 660 415, 740 400, 800 425 C 870 455, 930 505, 1037 458",
  },
  lekhak: {
    icon: House,
    pin: { x: 854, y: 630 },
    card: { x: 740, y: 650, w: 250 },
    d: "M590 390 C 590 480, 590 560, 680 580 C 760 598, 830 590, 854 630",
  },
  mandir: {
    icon: Landmark,
    pin: { x: 189, y: 508 },
    card: { x: 14, y: 528, w: 350 },
    d: "M590 390 C 520 440, 470 500, 370 496 C 300 493, 240 470, 189 508",
  },
};

const TREES = [
  [300, 250],
  [335, 275],
  [270, 285],
  [395, 600],
  [430, 625],
  [1100, 560],
  [1065, 585],
  [900, 100],
] as const;

type Phase = "idle" | "armed" | "play";

/**
 * Animated version of the supplied connectivity graphic. Roads draw outwards from the project as the
 * map scrolls into view; visitors who prefer reduced motion see the finished map.
 */
export function ConnectivityMap({ className }: { className?: string }) {
  const copy = useCopy();
  const distances = DHARKOT_DISTANCES.map((d) => ({
    ...d,
    place: copy("dharkot.place." + d.id, d.place),
    distance: copy("dharkot.distance." + d.id, d.distance),
  }));
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [run, setRun] = useState(0);
  const [canAnimate, setCanAnimate] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setCanAnimate(true);
    // Already on screen at load: leave the finished map in place rather than hiding it.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setPhase("armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPhase("play");
          io.disconnect();
        }
      },
      { rootMargin: "100000px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure className={className}>
      <div
        ref={ref}
        data-testid="connectivity-map"
        data-phase={phase}
        className={cn(
          "relative overflow-hidden border border-primary-foreground/10 bg-primary",
          phase === "armed" && "map-armed",
          phase === "play" && "map-play",
        )}
      >
        <svg
          key={run}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="block aspect-[5/4] w-full md:aspect-[1200/750]"
        >
          <defs>
            <radialGradient
              id="map-glow"
              cx={HUB.x}
              cy={HUB.y}
              r="520"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0"
                className="[stop-color:var(--color-forest-soft)]"
                stopOpacity="0.9"
              />
              <stop offset="1" className="[stop-color:var(--color-forest-deep)]" stopOpacity="1" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#map-glow)" />

          {/* Contour lines */}
          <g
            fill="none"
            className="stroke-primary-foreground"
            strokeOpacity="0.06"
            strokeWidth="1.2"
          >
            {[90, 150, 215, 285, 360, 440, 525, 615, 710].map((r, i) => (
              <ellipse
                key={r}
                cx={HUB.x + i * 9}
                cy={HUB.y - i * 5}
                rx={r * 1.25}
                ry={r * 0.82}
                transform={`rotate(${-14 + i * 3} ${HUB.x} ${HUB.y})`}
              />
            ))}
            {[70, 120, 175, 235].map((r) => (
              <ellipse
                key={`w${r}`}
                cx={170}
                cy={170}
                rx={r * 1.3}
                ry={r}
                transform="rotate(24 170 170)"
              />
            ))}
          </g>

          {/* Pines */}
          <g className="fill-primary-foreground" fillOpacity="0.1">
            {TREES.map(([x, y]) => (
              <path
                key={`${x}-${y}`}
                d={`M${x} ${y - 26} l11 16 h-6 l9 13 h-10 v8 h-8 v-8 h-10 l9 -13 h-6 z`}
              />
            ))}
          </g>

          {distances.map((dest, i) => {
            const g = GEOMETRY[dest.id];
            const Icon = g.icon;
            const maskId = `map-road-${dest.id}`;
            return (
              <g
                key={dest.id}
                className="map-dest"
                style={{ "--map-delay": `${i * 0.32}s` } as CSSProperties}
              >
                <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                  <path
                    d={g.d}
                    pathLength={1}
                    fill="none"
                    stroke="white"
                    strokeWidth="26"
                    strokeLinecap="round"
                    className="map-road"
                  />
                </mask>
                <g mask={`url(#${maskId})`} fill="none" strokeLinecap="round">
                  <path d={g.d} className="stroke-forest-deep" strokeWidth="15" />
                  <path d={g.d} className="stroke-stone" strokeOpacity="0.75" strokeWidth="9" />
                  <path
                    d={g.d}
                    className="map-centre stroke-gold"
                    strokeWidth="2"
                    strokeDasharray="11 9"
                  />
                </g>

                {/* Label card (larger screens; the list below the map covers phones) */}
                <g transform={`translate(${g.card.x} ${g.card.y})`} className="max-md:hidden">
                  <g className="map-pop">
                    <rect
                      width={g.card.w}
                      height={CARD_H}
                      rx="6"
                      className="fill-forest-deep stroke-primary-foreground"
                      fillOpacity="0.88"
                      strokeOpacity="0.28"
                    />
                    <circle
                      cx="39"
                      cy={CARD_H / 2}
                      r="20"
                      className="fill-primary-foreground"
                      fillOpacity="0.08"
                    />
                    <Icon
                      x={27}
                      y={CARD_H / 2 - 12}
                      width={24}
                      height={24}
                      strokeWidth={1.5}
                      className="text-gold"
                    />
                    <text
                      x="72"
                      y="33"
                      className="fill-primary-foreground font-sans"
                      fontSize="18"
                      fontWeight="600"
                    >
                      {dest.place}
                    </text>
                    <text
                      x="72"
                      y="60"
                      className="fill-gold font-sans"
                      fontSize="21"
                      fontWeight="700"
                    >
                      {dest.distance}
                    </text>
                  </g>
                </g>

                {/* Pin */}
                <g transform={`translate(${g.pin.x} ${g.pin.y})`}>
                  <g className="map-pop">
                    <g className="map-pin">
                      <path
                        d="M0 0 C -4 -8 -13 -14 -13 -25 A 13 13 0 1 1 13 -25 C 13 -14 4 -8 0 0 Z"
                        className="fill-gold stroke-forest-deep"
                        strokeWidth="1.5"
                      />
                      <circle cy="-25" r="4.5" className="fill-forest-deep max-md:hidden" />
                      <text
                        y="-20.5"
                        textAnchor="middle"
                        className="fill-forest-deep font-sans md:hidden"
                        fontSize="13"
                        fontWeight="700"
                      >
                        {i + 1}
                      </text>
                    </g>
                  </g>
                </g>
              </g>
            );
          })}

          {/* Project location */}
          <g transform={`translate(${HUB.x} ${HUB.y})`}>
            <circle r="58" fill="none" className="map-hub-ring stroke-gold" strokeWidth="2" />
            <circle r="58" className="fill-forest-deep stroke-gold" strokeWidth="1.5" />
            <circle r="47" className="fill-forest-soft" />
            <path
              d="M-30 12 L-10 -14 L2 2 L14 -18 L34 12"
              fill="none"
              className="stroke-gold"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M-12 22 v-11 l12 -10 l12 10 v11 z"
              className="fill-forest-soft stroke-gold"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <g transform="translate(0 100)">
              <rect x="-122" y="-32" width="244" height="64" rx="6" className="fill-gold" />
              <text
                y="-3"
                textAnchor="middle"
                className="fill-forest-deep font-serif"
                fontSize="27"
                fontWeight="600"
              >
                Dharkot Ridge
              </text>
              <text
                y="19"
                textAnchor="middle"
                className="fill-forest-deep font-sans"
                fontSize="11"
                fontWeight="600"
                letterSpacing="3"
              >
                PROJECT LOCATION
              </text>
            </g>
          </g>
        </svg>

        {canAnimate ? (
          <button
            type="button"
            onClick={() => {
              setRun((n) => n + 1);
              setPhase("play");
            }}
            className="absolute left-3 top-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest-deep/70 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/85 backdrop-blur-sm transition-colors hover:text-gold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Replay
          </button>
        ) : null}
      </div>

      {/* The same distances as text: the key on phones, and for screen readers everywhere. */}
      <ol className="mt-6 grid gap-x-8 sm:grid-cols-2 md:sr-only">
        {distances.map((dest, i) => (
          <li
            key={dest.id}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-4 border-b border-primary-foreground/15 py-3"
          >
            <span className="inline-flex size-6 items-center justify-center self-center bg-gold text-xs font-bold text-forest-deep">
              {i + 1}
            </span>
            <span className="min-w-0 text-primary-foreground/85">{dest.place}</span>
            <span className="font-serif text-2xl text-gold">approx. {dest.distance}</span>
          </li>
        ))}
      </ol>

      <figcaption className="mt-5 text-xs text-primary-foreground/60">
        Developer estimates • Illustrative connectivity diagram • Not to scale or for navigation
      </figcaption>
    </figure>
  );
}
