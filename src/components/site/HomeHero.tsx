import { useEffect, useState } from "react";
import { useCms, usePhoto } from "@/hooks/use-cms";
import { safeImage, safeLink } from "@/lib/cms";
import { ArrowDown, ArrowRight } from "lucide-react";

import { IMAGES } from "@/lib/images";
import { ARTIST_LABEL } from "@/lib/site";

import { btn } from "./styles";

export function HomeHero({ videoUrl }: { videoUrl?: string | null }) {
  const c = useCms().hero;
  const original = usePhoto()(IMAGES.villasSunrise);
  const slides = c.slides.filter((s) => safeImage(s));
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (videoUrl || slides.length < 2) return;
    const t = setInterval(
      () => setSlide((n) => (n + 1) % slides.length),
      Math.max(2, Math.min(60, c.seconds || 6)) * 1000,
    );
    return () => clearInterval(t);
  }, [videoUrl, slides.length, c.seconds]);
  const image =
    (!videoUrl && slides.length ? slides[slide % slides.length] : safeImage(c.image)) ||
    original.src;
  const hero = { ...original, src: image, srcSm: image === original.src ? original.srcSm : image };
  return (
    <section className="relative isolate flex h-[calc(100svh-5rem)] min-h-[620px] items-end overflow-hidden bg-forest-deep">
      <img
        src={hero.src}
        srcSet={`${safeImage(c.mobile) || hero.srcSm} 960w, ${hero.src} 1672w`}
        sizes="100vw"
        alt={hero.alt}
        width={1672}
        height={941}
        fetchPriority="high"
        className="slow-zoom absolute inset-0 -z-30 h-full w-full object-cover"
      />
      {videoUrl ? (
        <video
          data-testid="hero-video"
          className="absolute inset-0 -z-20 h-full w-full object-cover motion-reduce:hidden"
          src={videoUrl}
          poster={hero.src}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      ) : null}
      <div
        className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep/90 via-forest-deep/15 to-forest-deep/5"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-linear-to-r from-forest-deep/40 to-transparent"
        aria-hidden="true"
      />

      {c.overlay > 0 && (
        <div
          className="absolute inset-0 -z-10 bg-black"
          style={{ opacity: Math.min(1, c.overlay) }}
        />
      )}
      <div className="container-site pb-16 md:pb-24">
        <div className="fade-up aarvana-hero-copy max-w-4xl">
          <p className="eyebrow flex items-center gap-4 text-gold">
            <span className="gold-rule w-10" aria-hidden="true" />
            {c.eyebrow}
          </p>
          <h1 className="mt-7 text-[2.9rem] leading-[1.02] text-primary-foreground sm:text-7xl lg:text-[5.25rem]">
            {c.headline}
            <br />
            <span className="italic text-gold">{c.accent}</span>
          </h1>
          <p className="mt-7 max-w-xl text-base text-primary-foreground/90 md:text-lg">{c.text}</p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <a href={safeLink(c.buttonUrl) || "#projects"} className={btn.gold}>
              {c.button}
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a href={safeLink(c.secondaryUrl) || "/contact"} className={btn.outlineLight}>
              {c.secondary}
            </a>
          </div>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-8 right-8 hidden items-center gap-3 text-primary-foreground/80 transition-colors hover:text-gold lg:flex"
        aria-label="Scroll to about"
      >
        <span className="eyebrow">Scroll</span>
        <ArrowDown className="size-4" aria-hidden="true" />
      </a>
      <span className="absolute right-4 top-4 bg-forest-deep/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground backdrop-blur-sm">
        {ARTIST_LABEL}
      </span>
    </section>
  );
}
