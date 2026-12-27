import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { EnquiryForm } from "@/components/site/EnquiryForm";
import { HomeHero } from "@/components/site/HomeHero";
import { Photo } from "@/components/site/Photo";
import { Reveal } from "@/components/site/Reveal";
import { Eyebrow } from "@/components/site/Section";
import { btn, textLink } from "@/components/site/styles";
import { useSuspenseQuery } from "@tanstack/react-query";

import { resolveHeroVideo } from "@/lib/hero";
import { GALLERY_THEMES, IMAGES } from "@/lib/images";
import { siteSettingsQuery } from "@/lib/site-settings.functions";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aarvana Estates — Exceptional Places. Meaningful Living." },
      {
        name: "description",
        content:
          "Aarvana Estates LLP presents Dharkot Ridge and Aurelia Villa – Thanno: thoughtfully considered places near Dehradun where natural beauty meets refined living.",
      },
      { property: "og:title", content: "Aarvana Estates — Exceptional Places. Meaningful Living." },
      {
        property: "og:description",
        content: "Thoughtfully considered places near Dehradun where natural beauty meets refined living.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteSettingsQuery),
  component: Index,
  errorComponent: ({ reset }) => (
    <div className="container-site py-32 text-center">
      <h1 className="text-4xl">This page didn't load</h1>
      <button type="button" onClick={reset} className="eyebrow mt-8 bg-primary px-7 py-4 text-primary-foreground">
        Try again
      </button>
    </div>
  ),
  notFoundComponent: () => <div className="container-site py-32 text-center">Page not found</div>,
});

const themeCards = [
  { theme: GALLERY_THEMES[0], image: IMAGES.stoneWalkway, line: "Pine air, garden paths and open sky." },
  { theme: GALLERY_THEMES[1], image: IMAGES.masterSuite, line: "Stone, timber and quiet craftsmanship." },
  { theme: GALLERY_THEMES[2], image: IMAGES.twilight, line: "Stillness above the valley." },
] as const;

function Index() {
  const { data: settings } = useSuspenseQuery(siteSettingsQuery);
  return (
    <>
      <HomeHero videoUrl={resolveHeroVideo(settings)} />

      {/* About */}
      <section id="about" className="section-y scroll-mt-20">
        <div className="container-site grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
          <Reveal>
            <Eyebrow>About Aarvana</Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
              Rooted in Nature.
              <br />
              <span className="italic text-gold-ink">Inspired by Possibilities.</span>
            </h2>
            <p className="mt-8 max-w-xl text-lg text-foreground/85">
              At Aarvana Estates, we believe real estate is about more than owning a property. It is about discovering a
              place that reflects your aspirations and brings you closer to the lifestyle you envision.
            </p>
            <Link to="/about" className={`${textLink} mt-10`}>
              Our story
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={120} className="relative pb-14 pl-0 sm:pl-10">
            <Photo image={IMAGES.balconyDawn} className="aspect-[4/5] shadow-soft" imgClassName="object-[70%_center]" />
            <Photo
              image={IMAGES.gardenPath}
              sizes="(min-width: 640px) 280px, 45vw"
              label={false}
              className="absolute bottom-0 left-0 hidden aspect-[4/3] w-64 border-8 border-background sm:block"
            />
            <span className="absolute -right-3 top-10 hidden h-40 w-px bg-gold lg:block" aria-hidden="true" />
          </Reveal>
        </div>
      </section>

      {/* Featured projects */}
      <section id="projects" className="section-y scroll-mt-20 bg-secondary">
        <div className="container-site">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow>Featured Projects</Eyebrow>
              <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">Places with a point of view.</h2>
            </div>
            <p className="max-w-sm text-muted-foreground">Two addresses in the Dehradun hills, each shaped by its setting.</p>
          </Reveal>

          <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
            <Reveal>
              <Link to="/projects/dharkot-ridge" className="group relative block overflow-hidden bg-primary">
                <Photo
                  image={IMAGES.villasGolden}
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  label={false}
                  zoom={false}
                  className="aspect-[4/5] sm:aspect-[16/11]"
                  imgClassName="transition-transform duration-[1600ms] ease-out group-hover:scale-105 motion-reduce:transition-none"
                />
                <div className="absolute inset-0 bg-linear-to-t from-forest-deep/90 via-forest-deep/20 to-transparent" aria-hidden="true" />
                <span className="absolute right-4 top-4 bg-forest-deep/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground backdrop-blur-sm">
                  Artist impression • Proposed development
                </span>
                <div className="absolute inset-x-0 bottom-0 p-7 md:p-10">
                  <p className="eyebrow text-gold">01 — Dharkot, Dehradun</p>
                  <h3 className="mt-3 text-5xl text-primary-foreground md:text-6xl">Dharkot Ridge</h3>
                  <p className="mt-3 max-w-md text-primary-foreground/85">Proposed private 3 BHK villas in Dharkot, Dehradun.</p>
                  <span className="eyebrow mt-7 inline-flex items-center gap-3 border-b border-gold pb-2 text-primary-foreground">
                    Explore Dharkot Ridge
                    <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </Reveal>

            <Reveal delay={120} className="h-full">
              <Link
                to="/projects/aurelia-villa-thanno"
                className="group relative flex h-full min-h-[26rem] flex-col justify-between overflow-hidden bg-primary p-7 text-primary-foreground md:p-10"
              >
                <span className="pointer-events-none absolute -right-10 -top-16 font-serif text-[18rem] leading-none text-primary-foreground/5" aria-hidden="true">
                  A
                </span>
                <div className="relative">
                  <p className="eyebrow text-gold">02 — Thanno</p>
                  <p className="mt-6 inline-block border border-primary-foreground/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-foreground/75">
                    Details to be announced
                  </p>
                </div>
                <div className="relative">
                  <h3 className="text-5xl text-primary-foreground">
                    Aurelia Villa
                    <span className="block italic text-gold">Thanno</span>
                  </h3>
                  <p className="mt-4 text-primary-foreground/80">Discover the project in Thanno.</p>
                  <span className="eyebrow mt-7 inline-flex items-center gap-3 border-b border-gold pb-2">
                    Enquire for Project Details
                    <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Philosophy banner */}
      <section className="relative isolate overflow-hidden bg-forest-deep">
        <img
          src={IMAGES.twilight.src}
          srcSet={`${IMAGES.twilight.srcSm} 960w, ${IMAGES.twilight.src} 1672w`}
          sizes="100vw"
          alt={IMAGES.twilight.alt}
          width={1672}
          height={941}
          loading="lazy"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-forest-deep/60" aria-hidden="true" />
        <div className="container-site flex min-h-[34rem] flex-col items-center justify-center py-24 text-center md:min-h-[40rem]">
          <Reveal className="flex flex-col items-center">
            <p className="eyebrow text-gold">The Aarvana Philosophy</p>
            <span className="mt-6 block h-12 w-px bg-gold" aria-hidden="true" />
            <h2 className="mt-8 max-w-4xl text-5xl text-primary-foreground sm:text-6xl lg:text-7xl">
              A Different Perspective <span className="italic text-gold">on Living.</span>
            </h2>
            <p className="mt-8 max-w-2xl text-lg text-primary-foreground/85">
              We believe meaningful spaces connect people with their surroundings, offering a sense of belonging,
              tranquillity and possibility.
            </p>
          </Reveal>
        </div>
        <span className="absolute bottom-3 right-3 bg-forest-deep/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground backdrop-blur-sm">
          Artist impression • Proposed development
        </span>
      </section>

      {/* Lifestyle themes */}
      <section className="section-y">
        <div className="container-site">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow>Lifestyle & Gallery</Eyebrow>
              <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">Three ways to slow down.</h2>
            </div>
            <Link to="/gallery" className={textLink}>
              View the full gallery
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {themeCards.map((c, i) => (
              <Reveal key={c.theme} delay={i * 120} className={i === 1 ? "md:mt-14" : ""}>
                <Link to="/gallery" search={{ theme: c.theme }} className="group relative block overflow-hidden">
                  <Photo
                    image={c.image}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    label={false}
                    zoom={false}
                    className="aspect-[3/4]"
                    imgClassName="transition-transform duration-[1600ms] ease-out group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-forest-deep/85 via-transparent to-transparent" aria-hidden="true" />
                  <div className="absolute inset-x-0 bottom-0 p-7">
                    <p className="eyebrow text-gold">0{i + 1}</p>
                    <h3 className="mt-2 text-3xl text-primary-foreground lg:text-4xl">{c.theme}</h3>
                    <p className="mt-2 text-sm text-primary-foreground/80">{c.line}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-xs text-muted-foreground">All visuals are artist impressions of a proposed development.</p>
        </div>
      </section>

      {/* Enquiry */}
      <section id="enquire" className="section-y scroll-mt-20 bg-primary">
        <div className="container-site grid gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-20">
          <Reveal className="text-primary-foreground">
            <Eyebrow light>Enquire</Eyebrow>
            <h2 className="mt-7 text-4xl text-primary-foreground sm:text-5xl lg:text-6xl">
              Your Next Chapter <span className="italic text-gold">Begins Here.</span>
            </h2>
            <p className="mt-8 max-w-md text-lg text-primary-foreground/85">
              Connect with Aarvana Estates to learn about our projects and request a site visit.
            </p>
            <Link to="/contact" className={`${btn.outlineLight} mt-10`}>
              All contact details
            </Link>
          </Reveal>
          <Reveal delay={120}>
            <EnquiryForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
