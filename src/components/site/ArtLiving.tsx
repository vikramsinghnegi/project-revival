import { useState, useRef, useId, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { safeImage, safeLink, type Cms } from "@/lib/cms";
import { imageDisclosure } from "@/lib/image-disclosure";
import type { Living } from "@/lib/art-living";
import "./art-living.css";

export function ArtLiving({ value, brand }: { value: Living; brand: Cms["brand"] }) {
  const [active, setActive] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const prefix = useId();
  const rows = value.rows.filter((r) => r.visible && r.title.trim() && safeImage(r.image));
  if (!value.visible || !rows.length) return null;
  function follow(event: PointerEvent, id: string) {
    if (event.pointerType === "touch" || !stage.current) return;
    const box = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--stage", box.width + "px");
    stage.current.style.setProperty("--lx", event.clientX - box.left + "px");
    stage.current.style.setProperty("--ly", event.clientY - box.top + "px");
    setActive(id);
  }
  return (
    <section className="living" id="art-of-living" aria-labelledby={prefix}>
      <div className="container-site">
        {value.text && <p className="living-kicker">{value.text}</p>}
        <h2 id={prefix}>
          {value.title} <em>{value.accent}</em>
        </h2>
        <div
          className="living-stage"
          ref={stage}
          onPointerLeave={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setExpanded(null);
              setActive(null);
            }
          }}
        >
          {rows.map((row, i) => {
            const link = safeLink(row.link.trim());
            const open = expanded === row.id;
            const label = imageDisclosure(brand, row.image);
            const controls = prefix + "-" + i;
            return (
              <div className="living-row" key={row.id} data-lit={active === row.id || open}>
                <div
                  className="living-line"
                  onPointerMove={(e) => follow(e, row.id)}
                  onPointerEnter={(e) => follow(e, row.id)}
                  onPointerLeave={() => setActive(null)}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={controls}
                    onClick={() => {
                      setExpanded(open ? null : row.id);
                      setActive(null);
                    }}
                  >
                    <small>{String(i + 1).padStart(2, "0")}</small>
                    <span>{row.title}</span>
                    {!link && <ArrowUpRight aria-hidden="true" />}
                  </button>
                  {link && (
                    <a href={link} aria-label={"Explore " + row.title}>
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  )}
                </div>
                <figure
                  id={controls}
                  className={
                    "living-photo" + (open ? " is-open" : active === row.id ? " is-hover" : "")
                  }
                  aria-hidden={!open && active !== row.id}
                >
                  <img
                    src={safeImage(row.image)}
                    alt={row.alt || row.title}
                    loading="lazy"
                    decoding="async"
                  />
                  {label && <figcaption>{label}</figcaption>}
                </figure>
              </div>
            );
          })}
        </div>
        <div className="living-end">
          <span>{value.button}</span>
          <span>{value.signature}</span>
        </div>
      </div>
    </section>
  );
}
