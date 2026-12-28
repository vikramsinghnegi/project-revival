import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { imageSrcSet } from "@/lib/image-url";
import { ARTIST_LABEL } from "@/lib/site";
import { ProgressiveImage } from "./ProgressiveImage";

export function ProjectCard({
  title,
  location,
  summary,
  cta,
  image,
  status,
  disclosure = ARTIST_LABEL,
}: {
  title: ReactNode;
  location: ReactNode;
  summary?: ReactNode;
  cta: ReactNode;
  image?: { src: string; srcSm: string; alt: string } | undefined;
  status?: string;
  disclosure?: ReactNode;
}) {
  return (
    <>
      <div className="aarvana-card-image aarvana-image-frame">
        {image ? (
          <>
            <ProgressiveImage
              src={image.src}
              srcSet={imageSrcSet(image.src, image.srcSm)}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              alt={image.alt}
              loading="lazy"
              decoding="async"
              width={1672}
              height={941}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none"
            />
            {disclosure && <span className="aarvana-card-disclosure">{disclosure}</span>}
          </>
        ) : (
          <div className="aarvana-card-no-image">Project visuals to be announced</div>
        )}
      </div>
      <div className="aarvana-card-copy">
        <p className="eyebrow text-gold-ink">{location}</p>
        {status && <p className="mt-3 text-xs font-medium text-muted-foreground">{status}</p>}
        <h3 className="mt-3 text-primary">{title}</h3>
        {summary && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{summary}</p>}
        <div className="aarvana-card-cta">
          <span className="eyebrow">{cta}</span>
          <ArrowUpRight className="size-5 shrink-0 text-gold-ink" aria-hidden="true" />
        </div>
      </div>
    </>
  );
}
