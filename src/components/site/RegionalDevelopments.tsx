import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, ArrowRight, ExternalLink, ChevronDown } from "lucide-react";
import { ProgressiveImage } from "./ProgressiveImage";
import { Eyebrow } from "./Section";
import { btn } from "./styles";
import { Reveal } from "./Reveal";
import {
  officialSource,
  visibleDevelopments,
  type RegionalDevelopment,
  type RegionalSettings,
} from "@/lib/home-growth";
import { safeImage } from "@/lib/cms";

function DevelopmentCard({
  item,
  slug,
  full,
}: {
  item: RegionalDevelopment;
  slug: string;
  full: boolean;
}) {
  const image = safeImage(item.image);
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!full) return;
    const revealLinkedItem = () => {
      if (window.location.hash === "#development-" + item.id && details.current) {
        details.current.open = true;
      }
    };
    revealLinkedItem();
    window.addEventListener("hashchange", revealLinkedItem);
    return () => window.removeEventListener("hashchange", revealLinkedItem);
  }, [full, item.id]);
  return (
    <article id={full ? "development-" + item.id : undefined} className="aarvana-development-card">
      <div className="aarvana-development-image aarvana-image-frame">
        {image ? (
          <ProgressiveImage
            src={image}
            alt={item.imageAlt || item.title}
            loading="lazy"
            decoding="async"
            width={900}
            height={540}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="aarvana-development-placeholder">
            <MapPin size={30} aria-hidden="true" /> <span>{item.category}</span>
          </div>
        )}
        <span className="aarvana-development-status">{item.status}</span>
      </div>
      <div className="aarvana-development-copy">
        <p className="eyebrow text-gold-ink">{item.category}</p>
        <h3>{item.title}</h3>
        <p className="aarvana-development-location">
          <MapPin size={15} aria-hidden="true" />{" "}
          <span>
            {item.location}
            {item.distance ? " • " + item.distance : ""}
          </span>
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
        {full ? (
          <>
            {item.description && (
              <details ref={details} className="aarvana-development-details">
                <summary>
                  <span className="aarvana-details-closed">Read full details</span>
                  <span className="aarvana-details-open">Show less</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">
                  {item.description}
                </p>
              </details>
            )}
            {item.completion && (
              <p className="text-xs text-muted-foreground">Reported timeline: {item.completion}</p>
            )}
            <a
              className="aarvana-development-link"
              href={officialSource(item.source)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Official / reference source <ExternalLink size={15} aria-hidden="true" />
            </a>
          </>
        ) : (
          <Link
            to="/pages/$slug"
            params={{ slug }}
            hash={"development-" + item.id}
            className="aarvana-development-link"
          >
            Read more <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}

export function RegionalDevelopments({
  settings,
  slug,
  full = false,
}: {
  settings: RegionalSettings;
  slug: string;
  full?: boolean;
}) {
  const items = visibleDevelopments(settings, !full);
  if (!items.length) return null;
  return (
    <section
      id={full ? undefined : "regional-developments"}
      className={"aarvana-region section-y scroll-mt-20" + (full ? " aarvana-region-page" : "")}
    >
      <div className="container-site">
        {full ? (
          <div className="aarvana-region-page-heading aarvana-cover aarvana-inner-hero">
            <Eyebrow>Regional Developments & Connectivity</Eyebrow>
            <h1 className="mt-4 text-4xl sm:text-6xl">{settings.title}</h1>
            <p className="mt-3 mx-auto max-w-2xl text-muted-foreground">{settings.text}</p>
          </div>
        ) : (
          <Reveal className="aarvana-region-heading">
            <div>
              <Eyebrow>Regional Developments & Future Growth</Eyebrow>
              <h2 className="mt-4 text-4xl sm:text-5xl lg:text-6xl">{settings.title}</h2>
            </div>
            <p className="max-w-md text-muted-foreground">{settings.text}</p>
          </Reveal>
        )}
        <div
          className={
            full
              ? "aarvana-development-grid aarvana-development-grid-full"
              : "aarvana-development-grid"
          }
        >
          {items.map((item) => (
            <DevelopmentCard key={item.id} item={item} slug={slug} full={full} />
          ))}
        </div>
        {!full && (
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
              Third-party developments are independent of Aarvana Estates and subject to their
              respective approvals and timelines.
            </p>
            <Link className={btn.outline} to="/pages/$slug" params={{ slug }}>
              Explore All Developments <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
        {full && (
          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
            Third-party developments are independent of Aarvana Estates LLP. Information is
            indicative, subject to official approvals, changes and timelines. Verify details with
            the relevant authority or developer.
          </p>
        )}
      </div>
    </section>
  );
}
