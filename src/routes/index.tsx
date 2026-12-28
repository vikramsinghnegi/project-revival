import { imageSrcSet, imageUrl } from "@/lib/image-url";
import { cmsQuery } from "@/lib/cms.functions";
import { useCms, usePhoto } from "@/hooks/use-cms";
import { orderedSections, CmsBlocks } from "@/components/site/CmsBlocks";
import { CmsText } from "@/components/site/CmsText";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { getHomeFaq, regularHomeBlocks, withHomeFaqOrder } from "@/lib/home-faq";
import { HomeFaq } from "@/components/site/HomeFaq";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { ConnectivityMap } from "@/components/site/ConnectivityMap";
import { HomeHero } from "@/components/site/HomeHero";
import { Photo } from "@/components/site/Photo";
import { Reveal } from "@/components/site/Reveal";
import { Eyebrow } from "@/components/site/Section";
import { btn, textLink } from "@/components/site/styles";
import { useSuspenseQuery } from "@tanstack/react-query";

import { useProjects } from "@/hooks/use-projects";
import { resolveHeroVideo } from "@/lib/hero";
import { GALLERY_THEMES, IMAGES } from "@/lib/images";
import { splitTitle, type UpcomingProject } from "@/lib/projects";
import { ARTIST_LABEL } from "@/lib/site";
import { siteSettingsQuery } from "@/lib/site-settings.functions";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(siteSettingsQuery);
    const c = await context.queryClient.ensureQueryData(cmsQuery);
    return c.seo;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.title || "Aarvana Estates — Exceptional Places. Meaningful Living." },
      {
        name: "description",
        content:
          loaderData?.description ||
          "Aarvana Estates LLP presents Dharkot Ridge and Aurelia Villa – Thanno: thoughtfully considered places near Dehradun where natural beauty meets refined living.",
      },
      { property: "og:title", content: "Aarvana Estates — Exceptional Places. Meaningful Living." },
      {
        property: "og:description",
        content:
          "Thoughtfully considered places near Dehradun where natural beauty meets refined living.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(imageUrl(loaderData?.image)
        ? [{ property: "og:image", content: imageUrl(loaderData?.image) }]
        : []),
      ...(loaderData?.noindex ? [{ name: "robots", content: "noindex" }] : []),
    ],
  }),
  component: Index,
  errorComponent: ({ reset }) => (
    <div className="container-site py-32 text-center">
      <h1 className="text-4xl">
        <CmsText id="index.0" fallback={"This page didn't load"} />
      </h1>
      <button
        type="button"
        onClick={reset}
        className="eyebrow mt-8 rounded-full bg-primary px-7 py-4 text-primary-foreground"
      >
        <CmsText id="index.1" fallback={"Try again"} />
      </button>
    </div>
  ),
  notFoundComponent: () => (
    <div className="container-site py-32 text-center">
      <CmsText id="index.2" fallback={"Page not found"} />
    </div>
  ),
});

const themeCards = [
  {
    theme: GALLERY_THEMES[0],
    image: IMAGES.stoneWalkway,
    line: "Pine air, garden paths and open sky.",
  },
  {
    theme: GALLERY_THEMES[1],
    image: IMAGES.masterSuite,
    line: "Stone, timber and quiet craftsmanship.",
  },
  { theme: GALLERY_THEMES[2], image: IMAGES.twilight, line: "Stillness above the valley." },
] as const;

function UpcomingCard({
  project,
  index,
  compact,
}: {
  project: UpcomingProject;
  index: number;
  compact: boolean;
}) {
  const title = splitTitle(project.name);
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: project.slug }}
      className={`aarvana-project-card group relative isolate flex h-full flex-col justify-between gap-10 overflow-hidden bg-primary p-7 text-primary-foreground md:p-10 ${compact ? "min-h-[18rem]" : "min-h-[26rem]"}`}
    >
      {project.imageUrl ? (
        <>
          <img
            src={project.imageUrl}
            alt={`${project.name}, ${project.location}`}
            loading="lazy"
            className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
          <div
            className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep/95 via-forest-deep/60 to-forest-deep/40"
            aria-hidden="true"
          />
          <span className="absolute right-3 top-3 bg-forest-deep/70 px-2 py-1 text-[9px] font-medium uppercase tracking-[0.14em] text-primary-foreground backdrop-blur-sm">
            {ARTIST_LABEL}
          </span>
        </>
      ) : (
        <span
          className="pointer-events-none absolute -right-10 -top-16 -z-10 font-serif text-[18rem] leading-none text-primary-foreground/5"
          aria-hidden="true"
        >
          {project.name.trim().charAt(0).toUpperCase()}
        </span>
      )}
      <div>
        <p className="eyebrow text-gold">
          {String(index + 2).padStart(2, "0")} — {project.location}
        </p>
        {project.statusLabel ? (
          <p className="mt-6 inline-block border border-primary-foreground/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-foreground/75">
            {project.statusLabel}
          </p>
        ) : null}
      </div>
      <div>
        <h3 className={`text-primary-foreground ${compact ? "text-4xl" : "text-5xl"}`}>
          {title.main}
          {title.accent ? <span className="block italic text-gold">{title.accent}</span> : null}
        </h3>
        {project.summary ? (
          <p className="mt-4 text-primary-foreground/80">{project.summary}</p>
        ) : null}
        <span className="eyebrow mt-7 inline-flex items-center gap-3 border-b border-gold pb-2">
          <CmsText id="index.3" fallback={"Enquire for Project Details"} />
          <ArrowUpRight
            className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}

function Index() {
  const cms = useCms();
  const twilight = usePhoto()(IMAGES.twilight);
  const { data: settings } = useSuspenseQuery(siteSettingsQuery);
  const upcoming = useProjects().filter((p) => cms.projects[p.slug]?.featured !== false);
  return (
    <>
      {orderedSections(withHomeFaqOrder(cms.homeOrder), cms.homeHidden, {
        hero: <HomeHero videoUrl={resolveHeroVideo(settings)} />,
        about: (
          <section id="about" className="section-y scroll-mt-20">
            <div className="container-site grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
              <Reveal>
                <Eyebrow>
                  <CmsText id="index.4" fallback={"About Aarvana"} />
                </Eyebrow>
                <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
                  <CmsText id="index.5" fallback={"Rooted in Nature."} />
                  <br />
                  <span className="italic text-gold-ink">
                    <CmsText id="index.6" fallback={"Inspired by Possibilities."} />
                  </span>
                </h2>
                <p className="mt-8 max-w-xl text-lg text-foreground/85">
                  <CmsText
                    id="index.7"
                    fallback={
                      "At Aarvana Estates, we believe real estate is about more than owning a property. It is about discovering a place that reflects your aspirations and brings you closer to the lifestyle you envision."
                    }
                  />
                </p>
                <Link to="/about" className={`${textLink} mt-10`}>
                  <CmsText id="index.8" fallback={"Our story"} />
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Reveal>
              <Reveal delay={120} className="relative pb-14 pl-0 sm:pl-10">
                <Photo
                  image={IMAGES.balconyDawn}
                  className="aarvana-parallax aspect-[4/5] shadow-soft"
                  imgClassName="object-[70%_center]"
                />
                <Photo
                  image={IMAGES.gardenPath}
                  sizes="(min-width: 640px) 280px, 45vw"
                  label={false}
                  className="absolute bottom-0 left-0 hidden aspect-[4/3] w-64 border-8 border-background sm:block"
                />
                <span
                  className="absolute -right-3 top-10 hidden h-40 w-px bg-gold lg:block"
                  aria-hidden="true"
                />
              </Reveal>
            </div>
          </section>
        ),
        projects: (
          <section id="projects" className="section-y scroll-mt-20 bg-secondary">
            <div className="container-site">
              <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <Eyebrow>
                    <CmsText id="index.9" fallback={"Featured Projects"} />
                  </Eyebrow>
                  <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
                    <CmsText id="index.10" fallback={"Places with a point of view."} />
                  </h2>
                </div>
                <p className="max-w-sm text-muted-foreground">
                  <CmsText
                    id="index.11"
                    fallback={"Addresses in the Dehradun hills, each shaped by its setting."}
                  />
                </p>
              </Reveal>

              <div
                className={`mt-14 grid gap-8 ${upcoming.length > 0 ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]" : ""}`}
              >
                {cms.dharkot.visible && cms.dharkot.featured && (
                  <Reveal>
                    <Link
                      to="/projects/dharkot-ridge"
                      className="aarvana-project-card group relative block overflow-hidden bg-primary"
                    >
                      <Photo
                        image={IMAGES.villasGolden}
                        sizes="(min-width: 1024px) 60vw, 100vw"
                        label={false}
                        zoom={false}
                        className="aspect-[4/5] sm:aspect-[16/11]"
                        imgClassName="transition-transform duration-[1600ms] ease-out group-hover:scale-105 motion-reduce:transition-none"
                      />
                      <div
                        className="absolute inset-0 bg-linear-to-t from-forest-deep/90 via-forest-deep/20 to-transparent"
                        aria-hidden="true"
                      />
                      <span className="absolute right-4 top-4 bg-forest-deep/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground backdrop-blur-sm">
                        <CmsText
                          id="index.12"
                          fallback={"Artist impression • Proposed development"}
                        />
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-7 md:p-10">
                        <p className="eyebrow text-gold">
                          <CmsText id="index.13" fallback={"01 — Dharkot, Dehradun"} />
                        </p>
                        <h3 className="mt-3 text-5xl text-primary-foreground md:text-6xl">
                          <CmsText id="index.14" fallback={"Dharkot Ridge"} />
                        </h3>
                        <p className="mt-3 max-w-md text-primary-foreground/85">
                          <CmsText
                            id="index.15"
                            fallback={"Proposed private 3 BHK villas in Dharkot, Dehradun."}
                          />
                        </p>
                        <span className="eyebrow mt-7 inline-flex items-center gap-3 border-b border-gold pb-2 text-primary-foreground">
                          <CmsText id="index.16" fallback={"Explore Dharkot Ridge"} />
                          <ArrowUpRight
                            className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                )}

                {upcoming.length > 0 ? (
                  <div className="flex flex-col gap-8">
                    {upcoming.map((p, i) => (
                      <Reveal key={p.slug} delay={120 + i * 100} className="flex-1">
                        <UpcomingCard project={p} index={i} compact={upcoming.length > 1} />
                      </Reveal>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        ),
        connectivity: (
          <section
            id="connectivity"
            className="section-y scroll-mt-20 bg-forest-deep text-primary-foreground"
          >
            <div className="container-site">
              <Reveal className="grid gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end lg:gap-20">
                <div>
                  <Eyebrow light>
                    <CmsText
                      id="index.17"
                      fallback={"Dharkot Ridge • Accessibility & connectivity"}
                    />
                  </Eyebrow>
                  <h2 className="mt-7 text-4xl text-primary-foreground sm:text-5xl lg:text-6xl">
                    <CmsText id="index.18" fallback={"Rooted in Dharkot."} />{" "}
                    <span className="italic text-gold">
                      <CmsText id="index.19" fallback={"Connected to Dehradun."} />
                    </span>
                  </h2>
                </div>
                <div>
                  <p className="text-primary-foreground/80">
                    <CmsText
                      id="index.20"
                      fallback={
                        "Experience the surroundings for yourself. Arrange a site visit with the project team to understand the approach road, terrain and neighbourhood."
                      }
                    />
                  </p>
                  <Link
                    to="/projects/dharkot-ridge"
                    hash="location"
                    className="eyebrow group mt-7 inline-flex items-center gap-3 border-b border-gold pb-2 text-primary-foreground transition-colors hover:text-gold"
                  >
                    <CmsText id="index.21" fallback={"Explore the location"} />
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </Reveal>
              <ConnectivityMap className="mt-12 lg:mt-16" />
            </div>
          </section>
        ),
        philosophy: (
          <section className="relative isolate overflow-hidden bg-forest-deep">
            <img
              src={twilight.src}
              srcSet={imageSrcSet(twilight.src, twilight.srcSm)}
              sizes="100vw"
              alt={twilight.alt}
              width={1672}
              height={941}
              loading="lazy"
              className="absolute inset-0 -z-20 h-full w-full object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-forest-deep/60" aria-hidden="true" />
            <div className="container-site flex min-h-[34rem] flex-col items-center justify-center py-24 text-center md:min-h-[40rem]">
              <Reveal className="flex flex-col items-center">
                <p className="eyebrow text-gold">
                  <CmsText id="index.22" fallback={"The Aarvana Philosophy"} />
                </p>
                <span className="mt-6 block h-12 w-px bg-gold" aria-hidden="true" />
                <h2 className="mt-8 max-w-4xl text-5xl text-primary-foreground sm:text-6xl lg:text-7xl">
                  <CmsText id="index.23" fallback={"A Different Perspective"} />{" "}
                  <span className="italic text-gold">
                    <CmsText id="index.24" fallback={"on Living."} />
                  </span>
                </h2>
                <p className="mt-8 max-w-2xl text-lg text-primary-foreground/85">
                  <CmsText
                    id="index.25"
                    fallback={
                      "We believe meaningful spaces connect people with their surroundings, offering a sense of belonging, tranquillity and possibility."
                    }
                  />
                </p>
              </Reveal>
            </div>
            <span className="absolute bottom-3 right-3 bg-forest-deep/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground backdrop-blur-sm">
              <CmsText id="index.26" fallback={"Artist impression • Proposed development"} />
            </span>
          </section>
        ),
        lifestyle: (
          <section className="section-y">
            <div className="container-site">
              <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <Eyebrow>
                    <CmsText id="index.27" fallback={"Lifestyle & Gallery"} />
                  </Eyebrow>
                  <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
                    <CmsText id="index.28" fallback={"Three ways to slow down."} />
                  </h2>
                </div>
                <Link to="/gallery" className={textLink}>
                  <CmsText id="index.29" fallback={"View the full gallery"} />
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Reveal>

              <div className="mt-14 grid gap-6 md:grid-cols-3">
                {themeCards.map((c, i) => (
                  <Reveal key={c.theme} delay={i * 120} className={i === 1 ? "md:mt-14" : ""}>
                    <Link
                      to="/gallery"
                      search={{ theme: c.theme }}
                      className="group relative block overflow-hidden"
                    >
                      <Photo
                        image={c.image}
                        sizes="(min-width: 768px) 33vw, 100vw"
                        label={false}
                        zoom={false}
                        className="aspect-[3/4]"
                        imgClassName="transition-transform duration-[1600ms] ease-out group-hover:scale-105 motion-reduce:transition-none"
                      />
                      <div
                        className="absolute inset-0 bg-linear-to-t from-forest-deep/85 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-7">
                        <p className="eyebrow text-gold">0{i + 1}</p>
                        <h3 className="mt-2 text-3xl text-primary-foreground lg:text-4xl">
                          {c.theme}
                        </h3>
                        <p className="mt-2 text-sm text-primary-foreground/80">{c.line}</p>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
              <p className="mt-8 text-xs text-muted-foreground">
                <CmsText
                  id="index.30"
                  fallback={"All visuals are artist impressions of a proposed development."}
                />
              </p>
            </div>
          </section>
        ),
        faq: <HomeFaq faq={getHomeFaq(cms.homeBlocks)} />,
        enquire: (
          <section
            id="enquire"
            className="aarvana-contact-layout scroll-mt-20 bg-primary py-10 sm:py-14 lg:py-16"
          >
            <div className="container-site grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
              <Reveal className="min-w-0 text-primary-foreground">
                <Eyebrow light>
                  <CmsText id="index.31" fallback={"Enquire"} />
                </Eyebrow>
                <h2 className="mt-5 text-4xl leading-[1.08] text-primary-foreground sm:text-5xl lg:text-6xl">
                  <CmsText id="index.32" fallback={"Your Next Chapter"} />{" "}
                  <span className="italic text-gold">
                    <CmsText id="index.33" fallback={"Begins Here."} />
                  </span>
                </h2>
                <p className="mt-5 max-w-md text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
                  <CmsText
                    id="index.34"
                    fallback={
                      "Connect with Aarvana Estates to learn about our projects and request a site visit."
                    }
                  />
                </p>
                <Link to="/contact" className={`${btn.outlineLight} mt-6`}>
                  <CmsText id="index.35" fallback={"All contact details"} />
                </Link>
              </Reveal>
              <Reveal delay={120} className="min-w-0">
                <EnquiryForm />
              </Reveal>
            </div>
          </section>
        ),
      })}
      <CmsBlocks blocks={regularHomeBlocks(cms.homeBlocks)} />
    </>
  );
}
