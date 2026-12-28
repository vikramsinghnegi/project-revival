import { imageSrcSet } from "@/lib/image-url";
import { usePhoto, useCopy } from "@/hooks/use-cms";
import type { ReactNode } from "react";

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
  image,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  image?: { src: string; srcSm: string; alt: string };
  children?: ReactNode;
}) {
  const resolveImage = usePhoto();
  const copy = useCopy();
  if (image) image = resolveImage(image);
  title = copy("hero." + title, title);
  eyebrow = copy("hero." + eyebrow, eyebrow);
  if (intro) intro = copy("hero." + intro, intro);
  return (
    <section className="relative isolate flex min-h-[62svh] items-end overflow-hidden bg-primary">
      {image ? (
        <>
          <img
            src={image.src}
            srcSet={imageSrcSet(image.src, image.srcSm)}
            sizes="100vw"
            alt={image.alt}
            width={1672}
            height={941}
            fetchPriority="high"
            className="slow-zoom absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/45 to-forest-deep/10"
            aria-hidden="true"
          />
          <span className="absolute right-4 top-4 z-10 bg-forest-deep/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground backdrop-blur-sm">
            Artist impression • Proposed development
          </span>
        </>
      ) : null}
      <div className="container-site fade-up pb-14 pt-32 md:pb-20">
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1 className="mt-6 max-w-4xl text-5xl text-primary-foreground sm:text-6xl lg:text-7xl">
          {title}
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
