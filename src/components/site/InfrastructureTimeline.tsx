import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Minus, Plus } from "lucide-react";
import { activeUpdates, type Timeline } from "@/lib/infrastructure";

const dateLabel = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const count = (n: number) => String(n).padStart(2, "0");

export function InfrastructureTimeline({ settings: t }: { settings: Timeline }) {
  const rows = activeUpdates(t);
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const manual = useRef(false);
  const [selection, select] = useState({ index: 0, open: true });
  const index = Math.min(selection.index, rows.length - 1);
  const current = rows[index];
  const [broken, fail] = useState("");
  const [progress, setProgress] = useState(0);
  function choose(n: number, toggle = false) {
    manual.current = true;
    select({ index: n, open: !(toggle && index === n && selection.open) });
  }
  useEffect(() => {
    const el = list.current;
    if (!el || !window.matchMedia) return;
    const desktop = window.matchMedia(
      "(min-width: 960px) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;
    function measure() {
      frame = 0;
      if (!el) return;
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) {
        manual.current = false;
        return;
      }
      const mid = innerHeight * 0.52;
      const ratio = Math.max(0, Math.min(1, (mid - box.top) / Math.max(1, box.height)));
      setProgress(ratio);
      if (
        !desktop.matches ||
        !t.followScroll ||
        manual.current ||
        el.contains(document.activeElement)
      )
        return;
      const next = Math.min(rows.length - 1, Math.floor(ratio * rows.length));
      select((old) => (old.index === next ? old : { index: next, open: true }));
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [rows.length, t.followScroll]);
  if (!current) return null;
  return (
    <section className="av-infra" data-scroll-label="Infrastructure" aria-labelledby={id}>
      <header className="av-infra-heading">
        {t.eyebrow && <p className="eyebrow text-gold-ink">{t.eyebrow}</p>}
        <h2 id={id}>
          {t.heading} <em>{t.accent}</em>
        </h2>
        {t.intro && <p>{t.intro}</p>}
      </header>
      <div className="av-infra-grid">
        <figure>
          {broken !== current.image && (
            <img
              key={current.image}
              src={current.image}
              alt={current.alt}
              loading="lazy"
              decoding="async"
              onError={() => fail(current.image)}
            />
          )}
          <figcaption>
            <div aria-live="polite" aria-atomic="true">
              <small>
                {count(index + 1)} / {count(rows.length)}
              </small>
              <div className="font-serif">{current.caption || current.title}</div>
            </div>
            {rows.length > 1 && (
              <div className="av-infra-controls">
                <button
                  type="button"
                  aria-label="Previous infrastructure update"
                  onClick={() => choose((index + rows.length - 1) % rows.length)}
                >
                  <ArrowLeft size={19} />
                </button>
                <button
                  type="button"
                  aria-label="Next infrastructure update"
                  onClick={() => choose((index + 1) % rows.length)}
                >
                  <ArrowRight size={19} />
                </button>
              </div>
            )}
          </figcaption>
        </figure>
        <div>
          <div className="av-infra-list" ref={list}>
            <span
              className="av-infra-line"
              aria-hidden="true"
              style={{ transform: "scaleY(" + Math.max(progress, index / rows.length) + ")" }}
            />
            {rows.map((r, n) => {
              const open = n === index && selection.open;
              const Toggle = open ? Minus : Plus;
              return (
                <article
                  key={r.id}
                  data-active={index === n}
                  data-complete={r.status === "Open" || r.status === "Completed"}
                >
                  <h3>
                    <button
                      type="button"
                      id={id + "-btn-" + n}
                      aria-controls={id + "-panel-" + n}
                      aria-expanded={open}
                      onClick={() => choose(n, true)}
                    >
                      <small>
                        {r.status} <span> / </span>{" "}
                        <time dateTime={r.date}>
                          {dateLabel.format(new Date(r.date + "T00:00:00Z"))}
                        </time>
                      </small>
                      {r.title}
                      <Toggle aria-hidden="true" size={20} />
                    </button>
                  </h3>
                  <div hidden={!open} id={id + "-panel-" + n} aria-labelledby={id + "-btn-" + n}>
                    <p>{r.description}</p>
                    <a href={r.source} target="_blank" rel="noopener noreferrer">
                      {r.linkText.trim() || "View official update"}{" "}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          {t.note && <p className="av-infra-note">{t.note}</p>}
        </div>
      </div>
    </section>
  );
}
