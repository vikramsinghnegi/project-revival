import { useEffect, useRef } from "react";
import type Lenis from "lenis";

const interactive =
  "a[href], button, [role='button'], [role='menuitem'], summary";
const nativePointer =
  "input, textarea, select, [contenteditable='true'], iframe";
const nativeScroll =
  "input, textarea, select, [contenteditable], iframe, [role='dialog'], [role='listbox'], [role='menu'], [role='slider']";
const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function scrollProgress(top: number, height: number, viewport: number) {
  const range = height - viewport;
  return range > 0 ? clamp(top / range) : 0;
}

/** Smooth discrete mouse-wheel steps; leave touchpads, modified gestures and nested scrollers alone. */
export function discreteWheelDistance(mode: number, delta: number) {
  if (!Number.isFinite(delta) || delta === 0) return 0;
  if (mode === 1) return delta * 36;
  if (mode === 2) return 0; // Page-sized gestures remain native.
  return Math.abs(delta) >= 100 && (delta % 100 === 0 || delta % 120 === 0)
    ? delta
    : 0;
}

export function sectionName(section: HTMLElement, page: string) {
  if (section.tagName === "FOOTER") return "Footer";
  if (section.dataset["scrollLabel"]?.trim()) return section.dataset["scrollLabel"].trim();
  if (section.matches(".aarvana-home-hero, .aarvana-page-hero")) return page;
  const names: Record<string, string> = {
    about: "About Aarvana", projects: "Projects", "upcoming-projects": "Upcoming Projects",
    "art-of-living": "Art of Living", enquire: "Enquiry", visit: "Site Visit",
    questions: "Before You Visit", connectivity: "Connectivity", location: "Connectivity",
  };
  const title = names[section.id] ||
    section.querySelector(".eyebrow, .living-kicker")?.textContent?.trim() ||
    section.querySelector("h2, h1, h3")?.textContent?.trim() || page;
  return title.replace(/\s+/g, " ");
}

/** Public-only effects. No data fetching or hidden native cursor. */
export function PublicMotion({ pathname }: { pathname: string }) {
  const progress = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)");
    let progressFrame = 0;
    let cursorFrame = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let visible = false;
    let previousTime = 0;
    let smooth: Lenis | null = null;
    let disposed = false;

    const page = (pathname.split("/").filter(Boolean).pop() || "Home")
      .replace(/-/g, " ").replace(/\b[a-z]/g, c => c.toUpperCase());
    const main = document.querySelector(".aarvana-public-page");
    let sections: HTMLElement[] = [];
    let dirty = true;
    let last = "";
    const updateProgress = () => {
      progressFrame = 0;
      const scroll = document.scrollingElement ?? html;
      const value = scrollProgress(
        scroll.scrollTop,
        scroll.scrollHeight,
        scroll.clientHeight,
      );
      if (desktop.matches && !reduced.matches && window.innerWidth >= 1280 && label.current && percent.current) {
        if (dirty) {
          sections = Array.from(document.querySelectorAll<HTMLElement>(
            ".aarvana-public-page section, .aarvana-public-page [data-scroll-label], .aarvana-site-footer",
          )).filter(el => !el.closest("[hidden], [aria-hidden=true], [role=dialog]"));
          dirty = false;
        }
        const line = scroll.clientHeight * 0.42;
        let name = page;
        // Read geometry before changing the label or writing progress styles.
        for (const section of sections) {
          const rect = section.getBoundingClientRect();
          if (rect.height > 0 && rect.top <= line && rect.bottom > line) {
            name = sectionName(section, page);
          }
        }
        if (value === 1 && document.querySelector(".aarvana-site-footer")) name = "Footer";
        const amount = Math.round(value * 100) + "%";
        if (label.current.textContent !== name) label.current.textContent = name;
        if (percent.current.textContent !== amount) percent.current.textContent = amount;
      }
      const current = String(value);
      if (current === last) return;
      last = current;
      progress.current?.style.setProperty("--aarvana-progress", String(value));
      ruler.current?.style.setProperty("--aarvana-progress", String(value));
    };

    const queueProgress = () => {
      if (!progressFrame)
        progressFrame = window.requestAnimationFrame(updateProgress);
    };

    const hideCursor = () => {
      visible = false;
      cursor.current?.removeAttribute("data-visible");
      if (cursorFrame) window.cancelAnimationFrame(cursorFrame);
      cursorFrame = 0;
      previousTime = 0;
    };

    const tick = (time: number) => {
      cursorFrame = 0;
      if (!visible) return;
      const dt = previousTime ? Math.min(time - previousTime, 50) : 16;
      previousTime = time;
      const ease = 1 - Math.exp(-dt / 52);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.3;
      if (settled) {
        x = targetX;
        y = targetY;
      }
      if (cursor.current) {
        cursor.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      if (!settled) cursorFrame = window.requestAnimationFrame(tick);
      else previousTime = 0;
    };

    const move = (e: PointerEvent) => {
      if (!desktop.matches || reduced.matches || e.pointerType !== "mouse") {
        hideCursor();
        return;
      }
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest(nativePointer) || e.buttons !== 0) {
        hideCursor();
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        x = targetX;
        y = targetY;
        visible = true;
        if (cursor.current) {
          cursor.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          cursor.current.setAttribute("data-visible", "");
        }
      }
      cursor.current?.toggleAttribute(
        "data-interactive",
        Boolean(target?.closest(interactive)),
      );
      if (!cursorFrame) cursorFrame = window.requestAnimationFrame(tick);
    };

    // Eased, inertial page scrolling for mouse and trackpad. Touch screens keep their native
    // momentum; open dialogs, form controls and nested scrollers scroll natively.
    const startSmooth = async () => {
      if (smooth || reduced.matches || !desktop.matches) return;
      const { default: Lenis } = await import("lenis");
      if (disposed || smooth || reduced.matches || !desktop.matches) return;
      smooth = new Lenis({
        autoRaf: true,
        anchors: true,
        allowNestedScroll: true,
        lerp: 0.13,
        wheelMultiplier: 1,
        prevent: (node) => Boolean(node.closest(nativeScroll)),
        virtualScroll: ({ event }) =>
          !(
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey ||
            document.querySelector("dialog[open], [role='dialog'][data-state='open']") ||
            [html, document.body].some((el) =>
              ["hidden", "clip"].includes(getComputedStyle(el).overflowY),
            )
          ),
      });
    };
    const stopSmooth = () => {
      smooth?.destroy();
      smooth = null;
    };

    const leave = (e: PointerEvent) => {
      if (!e.relatedTarget) hideCursor();
    };
    const preferences = () => {
      html.toggleAttribute("data-aarvana-motion", !reduced.matches);
      if (reduced.matches || !desktop.matches) {
        hideCursor();
        stopSmooth();
      } else void startSmooth().catch(() => { /* Native scrolling remains available. */ });
      queueProgress();
    };

    preferences();
    updateProgress();
    const resize =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(queueProgress);
    resize?.observe(document.body);
    const changes = typeof MutationObserver === "undefined" ? null :
      new MutationObserver(() => { dirty = true; queueProgress(); });
    if (main) changes?.observe(main, { childList: true, subtree: true, characterData: true });
    window.addEventListener("scroll", queueProgress, { passive: true });
    window.addEventListener("resize", queueProgress, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("pointerdown", hideCursor, { passive: true });
    window.addEventListener("blur", hideCursor);
    window.addEventListener("keydown", hideCursor);
    reduced.addEventListener("change", preferences);
    desktop.addEventListener("change", preferences);

    return () => {
      disposed = true;
      stopSmooth();
      html.removeAttribute("data-aarvana-motion");
      hideCursor();
      if (progressFrame) window.cancelAnimationFrame(progressFrame);
      changes?.disconnect();
      resize?.disconnect();
      window.removeEventListener("scroll", queueProgress);
      window.removeEventListener("resize", queueProgress);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("pointerdown", hideCursor);
      window.removeEventListener("blur", hideCursor);
      window.removeEventListener("keydown", hideCursor);
      reduced.removeEventListener("change", preferences);
      desktop.removeEventListener("change", preferences);
    };
  }, [pathname]);

  return (
    <div className="aarvana-motion" aria-hidden="true">
      <div
        ref={progress}
        className="aarvana-scroll-progress"
        data-testid="scroll-progress"
      />
      <div ref={ruler} className="aarvana-scroll-ruler">
        <span />
        <div className="aarvana-scroll-readout">
          <span ref={label} />
          <span ref={percent} />
        </div>
      </div>
      <div ref={cursor} className="aarvana-cursor" data-testid="motion-cursor">
        <span />
      </div>
    </div>
  );
}
