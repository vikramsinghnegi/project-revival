import { imageSrcSet } from "@/lib/image-url";
import { useEffect, useRef, useState } from "react";
import { useCms, usePhoto } from "@/hooks/use-cms";
import { safeImage, safeLink } from "@/lib/cms";
import { ArrowDown, ArrowRight } from "lucide-react";

import { IMAGES } from "@/lib/images";
import { imageDisclosure } from "@/lib/image-disclosure";

import { btn } from "./styles";

export function HomeHero({ videoUrl }: { videoUrl?: string | null }) {
  const heroRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = heroRef.current;
    const header = document.querySelector(".aarvana-header-row")?.closest("header");
    if (!element || !header) return;
    const measure = () => {
      element.style.setProperty("--home-header-height", header.getBoundingClientRect().height + "px");
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  const [videoReady,setVideoReady] = useState(false);
  useEffect(()=>{
    if(!videoUrl)return;
    const network = (navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
    if(network?.saveData||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
    const show=()=>setVideoReady(true);
    if(document.readyState==="complete")show();
    else window.addEventListener("load",show,{once:true});
    return ()=>window.removeEventListener("load",show);
  },[videoUrl]);
  const cms = useCms();
  const c = cms.hero;
  const original = usePhoto()(IMAGES.villasSunrise);
  const slides = c.slides.map(safeImage).filter(Boolean);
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
    (!videoUrl && slides.length
      ? slides[slide % slides.length]
      : c.image === IMAGES.villasSunrise.src
        ? original.src
        : safeImage(c.image)) || original.src;
  const hero = { ...original, src: image, srcSm: image === original.src ? original.srcSm : image };
  const mobileImage = safeImage(c.mobile);
  const desktopDisclosure = imageDisclosure(cms.brand, videoUrl || hero.src);
  const mobileDisclosure = imageDisclosure(cms.brand, videoUrl || mobileImage || hero.src);
  const separateDisclosure = desktopDisclosure !== mobileDisclosure;
  const badge =
    "absolute right-3 top-3 max-w-[85%] text-right bg-forest-deep/70 sm:right-4 sm:top-4 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground backdrop-blur-sm";
  return (
    <section ref={heroRef} className="aarvana-home-hero relative isolate flex items-end overflow-hidden bg-forest-deep">
      <picture className="absolute inset-0 -z-30 block h-full w-full">
        {mobileImage && <source media="(max-width: 767px)" srcSet={mobileImage} />}
        <img
          src={hero.src}
          srcSet={imageSrcSet(hero.src, hero.srcSm)}
          sizes="100vw"
          alt={c.imageAlt?.trim() || hero.alt}
          width={1672}
          height={941}
          fetchPriority="high"
          className="slow-zoom h-full w-full object-cover object-[62%_center] md:object-center"
        />
      </picture>
      {videoUrl && videoReady ? (
        <video
          data-testid="hero-video"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_center] md:object-center motion-reduce:hidden"
          src={videoUrl}
          poster={hero.src}
          preload="none"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      ) : null}
      <div
        className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep/75 via-forest-deep/10 to-forest-deep/5"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-linear-to-r from-forest-deep/45 via-forest-deep/10 to-transparent"
        aria-hidden="true"
      />

      {c.overlay > 0 && (
        <div
          className="absolute inset-0 -z-10 bg-black"
          style={{ opacity: Math.min(1, c.overlay) }}
        />
      )}
      <div className="container-site min-w-0 pt-20 pb-10 sm:pb-16 lg:pb-[clamp(6rem,14vh,9rem)]">
        <div className="fade-up aarvana-hero-copy min-w-0 max-w-4xl">
          <p className="eyebrow flex items-center gap-4 text-gold">
            <span className="gold-rule w-10" aria-hidden="true" />
            {c.eyebrow}
          </p>
          <h1 className="mt-5 wrap-break-word text-[clamp(2.5rem,8.5vw,3.3rem)] leading-[1.04] text-primary-foreground sm:text-7xl lg:mt-7 lg:text-[5.25rem]">
            {c.headline}
            <br />
            <span className="italic text-gold">{c.accent}</span>
          </h1>
          <p className="mt-5 max-w-xl wrap-break-word text-base leading-relaxed text-primary-foreground md:text-lg">
            {c.text}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:mt-8">
            <a
              href={safeLink(c.buttonUrl) || "#projects"}
              className={btn.gold + " min-h-11 text-center tracking-[0.15em]"}
            >
              {c.button}
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={safeLink(c.secondaryUrl) || "/contact"}
              className={btn.outlineLight + " min-h-11 text-center tracking-[0.15em]"}
            >
              {c.secondary}
            </a>
          </div>
        </div>
      </div>

      {!cms.homeHidden.includes("about") && (
        <a
          href="#about"
          className="aarvana-hero-scroll absolute bottom-6 right-24 hidden min-h-11 items-center gap-3 rounded-full border border-primary-foreground/35 bg-forest-deep/35 px-4 text-primary-foreground transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-gold lg:flex"
          aria-label="Scroll to about"
        >
          <span className="eyebrow">Scroll</span>
          <ArrowDown className="size-4 shrink-0" aria-hidden="true" />
        </a>
      )}
      {desktopDisclosure && (
        <span className={badge + (separateDisclosure ? " hidden md:block" : "")}>
          {desktopDisclosure}
        </span>
      )}
      {separateDisclosure && mobileDisclosure && (
        <span className={badge + " md:hidden"}>{mobileDisclosure}</span>
      )}
    </section>
  );
}
