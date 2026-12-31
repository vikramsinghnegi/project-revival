import { imageSrcSet } from "@/lib/image-url";
import { usePhoto, useCopy } from "@/hooks/use-cms";
import type { ReactNode } from "react";

import { ProgressiveImage } from "./ProgressiveImage";
import { ArtistLabel } from "./Photo";
import { cn } from "@/lib/utils";

export function Eyebrow({
  children,
  light = false,
  className,
}: {
  children: ReactNode;
  light?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "eyebrow flex items-center gap-4",
        light ? "text-gold" : "text-gold-ink",
        className,
      )}
    >
      <span className="gold-rule w-10" aria-hidden="true" />
      {children}
    </p>
  );
}

export function PageHero({
  eyebrow,
  title,
  intro,
  accent,
  image,
  background,
  scrollLabel,
  independentImage = false,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  accent?: string | undefined;
  scrollLabel?: string;
  independentImage?: boolean;
  background?: { mobile: string; position: string; shade: number };
  image?: { src: string; srcSm: string; alt: string } | undefined;
  children?: ReactNode;
}) {
  const resolveImage = usePhoto();
  const copy = useCopy();
  if (image && !independentImage) image = resolveImage(image);
  title = copy("hero." + title, title);
  eyebrow = copy("hero." + eyebrow, eyebrow);
  if (intro) intro = copy("hero." + intro, intro);
  return (
    <section data-scroll-label={scrollLabel} className="aarvana-page-hero aarvana-inner-hero relative isolate flex items-end overflow-hidden bg-primary">
      {image ? (
        <>
          <picture className="contents">
            {background?.mobile && <source media="(max-width: 767px)" srcSet={background.mobile} />}
            <ProgressiveImage
              style={background ? { objectPosition: background.position } : undefined}
              src={image.src}
              srcSet={imageSrcSet(image.src, image.srcSm)}
              sizes="100vw"
              alt={image.alt}
              width={1672}
              height={941}
              loading="eager"
              fetchPriority="high"
              className="slow-zoom absolute inset-0 -z-20 h-full w-full object-cover"
            />
          </picture>
          <div
            style={
              background?.shade
                ? { backgroundColor: "rgba(0,0,0," + background.shade + ")" }
                : undefined
            }
            className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/45 to-forest-deep/10"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 -z-10 bg-linear-to-r from-forest-deep/80 via-forest-deep/45 to-forest-deep/5 max-md:via-forest-deep/55 max-md:to-forest-deep/30"
            aria-hidden="true"
          />
          <ArtistLabel
            imageSrc={image.src}
            className={cn(
              "bottom-auto right-4 top-4 max-w-[85%] text-right",
              background?.mobile && "hidden md:block",
            )}
          />
          {background?.mobile && (
            <ArtistLabel
              imageSrc={background.mobile}
              className="bottom-auto right-4 top-4 max-w-[85%] text-right md:hidden"
            />
          )}
        </>
      ) : null}
      <div className="container-site fade-up aarvana-page-hero-content">
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1 className="aarvana-page-hero-title mt-6 max-w-4xl text-primary-foreground">
          {title}
          {accent && <span className="block italic text-gold">{accent}</span>}
        </h1>
        {intro ? (
          <p className="mt-6 max-w-2xl text-base text-primary-foreground/85 md:text-lg">{intro}</p>
        ) : null}
        {children}
      </div>
    </section>
  );
}

export function Disclaimer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "border-l border-gold pl-4 text-xs leading-relaxed text-muted-foreground",
        className,
      )}
    >
      {children}
    </p>
  );
}
