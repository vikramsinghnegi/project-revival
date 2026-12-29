import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Play, Pause, RotateCcw } from "lucide-react";
import { useCopy } from "@/hooks/use-cms";
import { DHARKOT_DISTANCES, type DistanceId } from "@/lib/site";
import "./connectivity-route.css";

const last = 9,
  ridge = 8;
const clamp = (n: number, max = last) => Math.max(0, Math.min(max, n));
const pad = (i: number) => String(i + 1).padStart(2, "0");
function stopsFor(copy: ReturnType<typeof useCopy>) {
  const place = (id: DistanceId, name?: string) => {
    const d = DHARKOT_DISTANCES.find((item) => item.id === id)!;
    return [
      copy("dharkot.place." + id, name ?? d.place),
      copy("dharkot.distance." + id, d.distance),
    ] as const;
  };
  return [
    place("airport", "Jolly Grant Airport"),
    place("thano"),
    ["Choice Hotels*", "Reported hotel"],
    ["Lemon Tree*", "Reported resort"],
    place("lekhak"),
    place("institute"),
    ["Le Méridien Dehradun Resort & Spa*", "Location unverified"],
    place("mandir"),
    ["Dharkot Ridge", "Proposed villa community"],
    ["ITC Villa Community*", "Reported villa project"],
  ] as const;
}
function routeFocus(button: HTMLButtonElement, index: number) {
  button.parentElement
    ?.querySelectorAll<HTMLButtonElement>(".dr-stop")
    [index]?.focus({ preventScroll: true });
}
const y = (i: number) => 155 + i * 150;
const x = (i: number) => (i % 2 ? 258 : 402);
const road =
  "M330 5 C330 80 402 80 402 155" +
  Array.from(
    { length: last },
    (_, i) => ` C${x(i)} ${y(i + 1) - 68} ${x(i + 1)} ${y(i + 1) - 82} ${x(i + 1)} ${y(i + 1)}`,
  ).join("") +
  " C258 1585 330 1590 330 1695";
const contours = Array.from(
  { length: 14 },
  (_, i) =>
    `M-140 ${60 + i * 37} C200 ${-160 + i * 36} 285 ${510 + i * 18} 610 ${210 + i * 35} S1050 ${-50 + i * 42} 1460 ${100 + i * 37}`,
);
type Controls = { jump: (n: number) => void; toggle: () => void; replay: () => void };
export function ConnectivityMap({ locationLink }: { locationLink?: ReactNode }) {
  const copy = useCopy();
  const stops = stopsFor(copy);
  const root = useRef<HTMLElement>(null),
    panel = useRef<HTMLDivElement>(null),
    map = useRef<HTMLDivElement>(null),
    strip = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null),
    reveal = useRef<SVGPathElement>(null),
    light = useRef<SVGGElement>(null);
  const controls = useRef<Controls | null>(null);
  const [active, setActive] = useState(0),
    [playing, setPlaying] = useState(false);
  const uid = "road" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  useEffect(() => {
    const section = root.current!,
      frame = panel.current!,
      viewport = map.current!,
      route = strip.current!,
      measure = path.current!;
    if (!measure.getTotalLength) return;
    const length = measure.getTotalLength();
    const stops = Array.from({ length: last + 1 }, (_, i) => {
      let lo = 0,
        hi = length;
      for (let k = 0; k < 18; k++) {
        const m = (lo + hi) / 2;
        if (measure.getPointAtLength(m).y < y(i)) lo = m;
        else hi = m;
      }
      return (lo + hi) / 2;
    });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0,
      target = 0,
      running = false,
      raf = 0,
      previous = 0,
      hold = 0,
      started = false,
      inView = false;
    let scale = 1,
      h = 0,
      travel = 0,
      from = 0,
      anchor = 0,
      anchorStop = 0,
      old = -1;
    function draw() {
      const i = Math.min(last - 1, Math.floor(current));
      const dist = stops[i]! + (stops[i + 1]! - stops[i]!) * (current - i);
      const p = measure.getPointAtLength(dist);
      reveal.current!.setAttribute("stroke-dashoffset", String(1 - dist / length));
      light.current!.setAttribute("transform", `translate(${p.x} ${p.y})`);
      const shift = clamp(p.y * scale - h * 0.51, Math.max(0, 1700 * scale - h));
      route.style.transform = `translateY(${-shift}px)`;
      frame.style.setProperty("--route-fill", (current + 1) * 10 + "%");
      const n = Math.round(current);
      if (n !== old) {
        old = n;
        setActive(n);
      }
    }
    function tick(now: number) {
      raf = 0;
      const dt = previous ? Math.min(now - previous, 100) : 0;
      previous = now;
      if (running && now >= hold) {
        const next = target + dt / 1500;
        if (target < ridge && next >= ridge) {
          target = ridge;
          hold = now + 2500;
        } else target = clamp(next);
        if (target >= last) {
          anchor = from;
          anchorStop = last;
          play(false);
        }
      }
      current = reduce.matches ? target : current + (target - current) * (1 - Math.exp(-dt / 105));
      if (Math.abs(current - target) < 0.001) current = target;
      draw();
      if (running || current !== target) raf = requestAnimationFrame(tick);
    }
    function queue() {
      if (!raf) {
        previous = 0;
        raf = requestAnimationFrame(tick);
      }
    }
    function play(on: boolean) {
      running = on;
      setPlaying(on);
      if (on) queue();
    }
    function jump(n: number) {
      started = true;
      play(false);
      hold = 0;
      target = clamp(n);
      anchor = from;
      anchorStop = target;
      queue();
    }
    function replay() {
      jump(0);
      current = 0;
      hold = performance.now() + 650;
      play(true);
    }
    controls.current = {
      jump,
      replay,
      toggle: () => {
        started = true;
        if (!running && target >= last) replay();
        else play(!running);
      },
    };
    // Native page scrolling drives the pinned panel. Re-anchor after a seek so scrolling
    // continues from the selected stop without intercepting wheel or touch events.
    function progress() {
      const box = section.getBoundingClientRect();
      return clamp((parseFloat(getComputedStyle(frame).top) || 0) - box.top, travel);
    }
    function resize() {
      frame.style.setProperty("--panel-h", frame.offsetHeight + "px");
      scale = route.clientWidth / 660;
      h = viewport.clientHeight;
      travel = Math.max(0, section.offsetHeight - frame.offsetHeight);
      from = progress();
      anchor = from;
      if (!started && from > 0 && travel) {
        started = true;
        current = target = (last * from) / travel;
      }
      anchorStop = target;
      draw();
    }
    function scroll() {
      if (!travel) return;
      const pos = progress();
      if (pos === from) return;
      if (running) {
        anchor = from;
        anchorStop = target;
        play(false);
      }
      started = true;
      from = pos;
      target =
        pos <= 0
          ? 0
          : pos >= travel
            ? last
            : pos < anchor
              ? (anchorStop * pos) / anchor
              : anchorStop + ((last - anchorStop) * (pos - anchor)) / (travel - anchor);
      target = clamp(target);
      queue();
    }
    function motion() {
      if (reduce.matches) play(false);
      resize();
    }
    resize();
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
        if (!inView) {
          play(false);
          return;
        }
        if (!started && !reduce.matches && entry!.intersectionRatio >= 0.62) replay();
      },
      { threshold: [0, 0.62] },
    );
    observer.observe(frame);
    const sizes = new ResizeObserver(resize);
    sizes.observe(frame);
    sizes.observe(viewport);
    window.addEventListener("scroll", scroll, { passive: true });
    reduce.addEventListener("change", motion);
    return () => {
      controls.current = null;
      observer.disconnect();
      sizes.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scroll);
      reduce.removeEventListener("change", motion);
    };
  }, []);
  return (
    <section
      ref={root}
      id="connectivity"
      className="dr-route"
      aria-label="Dharkot Ridge connectivity"
    >
      <div className="dr-panel" ref={panel} data-testid="connectivity-map">
        <svg
          className="dr-contours"
          viewBox="0 0 1400 800"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {contours.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <div className="dr-layout">
          <div className="dr-copy">
            <p className="dr-kicker">
              {copy("index.17", "Dharkot Ridge · Accessibility & connectivity")}
            </p>
            <h2>
              {copy("index.18", "Rooted in Dharkot.")}
              <br />
              <em>{copy("index.19", "Connected to Dehradun.")}</em>
            </h2>
            <p className="dr-desc">
              {copy(
                "index.20",
                "Arrange a site visit to explore the approach road, terrain and neighbourhood.",
              )}
            </p>
            <button
              type="button"
              className="dr-explore"
              onClick={() => controls.current?.jump(ridge)}
            >
              {copy("index.21", "Explore the location")}
              <ArrowRight size={19} />
            </button>
            <div className="dr-progress">
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={active + 1}
                aria-label="Route progress"
                aria-valuetext={stops[active]!.join(", ")}
                onChange={(e) => controls.current?.jump(Number(e.target.value) - 1)}
              />
              <div className="dr-count">
                <span>{pad(active)} / 10</span>
                <small>↓ Scroll to explore</small>
              </div>
              <div className="dr-controls">
                <button type="button" onClick={() => controls.current?.toggle()}>
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                  {playing ? "Pause" : "Play"}
                </button>
                <button type="button" onClick={() => controls.current?.replay()}>
                  <RotateCcw size={16} /> Replay
                </button>
                {locationLink}
              </div>
            </div>
          </div>
          <div ref={map} className="dr-map">
            <div className="dr-strip" ref={strip}>
              <svg viewBox="0 0 660 1700" aria-hidden="true">
                <defs>
                  <radialGradient id={uid + "glow"}>
                    <stop stopColor="#ffd979" stopOpacity=".8" />
                    <stop offset="1" stopColor="#ffd979" stopOpacity="0" />
                  </radialGradient>
                  <mask
                    id={uid + "mask"}
                    maskUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="660"
                    height="1700"
                  >
                    <path
                      ref={reveal}
                      d={road}
                      stroke="white"
                      strokeWidth="28"
                      fill="none"
                      pathLength="1"
                      strokeDasharray="1 1"
                      strokeDashoffset="1"
                    />
                  </mask>
                </defs>
                <g fill="none">
                  <path ref={path} d={road} stroke="#546e59" strokeWidth="20" />
                  <path d={road} stroke="#102e23" strokeWidth="17" />
                  <path d={road} stroke="#738875" strokeDasharray="7 8" />
                  <g mask={`url(#${uid}mask)`}>
                    <path d={road} stroke="#d5b878" strokeWidth="20" />
                    <path d={road} stroke="#12382a" strokeWidth="17" />
                    <path d={road} stroke="#fff0c8" strokeWidth="1.5" strokeDasharray="7 8" />
                  </g>
                </g>
                <g ref={light} transform="translate(402 155)" className="dr-light">
                  <circle r="23" fill={`url(#${uid}glow)`} />
                  <circle r="5" fill="#ffdb81" />
                  <circle r="2.8" fill="white" />
                </g>
              </svg>
              {stops.map(([name, detail], i) => (
                <button
                  key={i}
                  type="button"
                  className={
                    "dr-stop " + (i % 2 ? "dr-west" : "dr-east") + (i === ridge ? " dr-home" : "")
                  }
                  style={{ top: y(i) / 17 + "%" }}
                  aria-current={active === i ? "step" : undefined}
                  tabIndex={active === i ? 0 : -1}
                  onKeyDown={(event) => {
                    const step = ["ArrowDown", "ArrowRight"].includes(event.key)
                      ? 1
                      : ["ArrowUp", "ArrowLeft"].includes(event.key)
                        ? -1
                        : 0;
                    if (!step) return;
                    event.preventDefault();
                    const next = clamp(i + step);
                    controls.current?.jump(next);
                    routeFocus(event.currentTarget, next);
                  }}
                  onClick={() => controls.current?.jump(i)}
                >
                  <span className="dr-num">{pad(i)}</span>
                  <span className="dr-label">
                    {name}
                    <small>{detail}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="dr-foot">
            <span>
              Developer estimates · Illustrative route only · Not for navigation.
              <br />* Reported projects. Sites and brand affiliations unconfirmed.
            </span>
            <span>Aarvana Estates</span>
          </div>
        </div>
      </div>
    </section>
  );
}
