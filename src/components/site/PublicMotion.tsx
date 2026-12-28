import { useEffect, useRef } from "react";

const interactive =
  "a[href], button, [role='button'], [role='menuitem'], summary";
const nativePointer =
  "input, textarea, select, [contenteditable='true'], iframe";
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

/** Public-only effects. No data fetching or hidden native cursor. */
export function PublicMotion({ pathname }: { pathname: string }) {
  const progress = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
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
    let wheelTarget = 0;
    let lastWheel = -Infinity;
    let wheelDirection = 0;

    const updateProgress = () => {
      progressFrame = 0;
      const scroll = document.scrollingElement ?? html;
      const value = scrollProgress(
        scroll.scrollTop,
        scroll.scrollHeight,
        scroll.clientHeight,
      );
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

    const wheel = (e: WheelEvent) => {
      if (
        reduced.matches ||
        !desktop.matches ||
        e.defaultPrevented ||
        !e.cancelable ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.deltaX !== 0 ||
        !(e.target instanceof Element) ||
        e.target.closest(
          "input, textarea, select, [contenteditable], iframe, [role='dialog'], [role='listbox'], [role='menu'], [role='slider']",
        )
      )
        return;
      const mode = e.deltaMode;
      const distance = discreteWheelDistance(mode, e.deltaY);
      if (
        !distance ||
        document.querySelector(
          "dialog[open], [role='dialog'][data-state='open']",
        )
      )
        return;
      if (
        [html, document.body].some((el) =>
          ["hidden", "clip"].includes(getComputedStyle(el).overflowY),
        )
      )
        return;
      for (
        let el: Element | null = e.target;
        el && el !== document.body && el !== html;
        el = el.parentElement
      ) {
        if (/^(auto|scroll|overlay)$/.test(getComputedStyle(el).overflowY))
          return;
      }
      const scroll = document.scrollingElement ?? html;
      const limit = Math.max(0, scroll.scrollHeight - scroll.clientHeight);
      const time = performance.now();
      const direction = Math.sign(distance);
      const start =
        time - lastWheel < 160 && direction === wheelDirection
          ? wheelTarget
          : scroll.scrollTop;
      const next = Math.max(0, Math.min(limit, start + distance));
      if (next === scroll.scrollTop) return;
      e.preventDefault();
      wheelTarget = next;
      lastWheel = time;
      wheelDirection = direction;
      window.scrollTo({ top: next, behavior: "smooth" });
    };

    const leave = (e: PointerEvent) => {
      if (!e.relatedTarget) hideCursor();
    };
    const preferences = () => {
      html.toggleAttribute("data-aarvana-motion", !reduced.matches);
      if (reduced.matches || !desktop.matches) hideCursor();
      queueProgress();
    };

    preferences();
    updateProgress();
    const resize =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(queueProgress);
    resize?.observe(document.body);
    window.addEventListener("scroll", queueProgress, { passive: true });
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("resize", queueProgress, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("pointerdown", hideCursor, { passive: true });
    window.addEventListener("blur", hideCursor);
    window.addEventListener("keydown", hideCursor);
    reduced.addEventListener("change", preferences);
    desktop.addEventListener("change", preferences);

    return () => {
      html.removeAttribute("data-aarvana-motion");
      hideCursor();
      if (progressFrame) window.cancelAnimationFrame(progressFrame);
      resize?.disconnect();
      window.removeEventListener("scroll", queueProgress);
      window.removeEventListener("wheel", wheel);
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
      </div>
      <div ref={cursor} className="aarvana-cursor" data-testid="motion-cursor">
        <span />
      </div>
    </div>
  );
}
