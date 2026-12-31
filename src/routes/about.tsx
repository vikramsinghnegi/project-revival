import { company, aboutDefault, aboutFields, aboutHero } from "@/lib/about-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Photo } from "@/components/site/Photo";
import { Reveal } from "@/components/site/Reveal";
import { Eyebrow, PageHero } from "@/components/site/Section";
import { btn } from "@/components/site/styles";
import { IMAGES } from "@/lib/images";
import { useCms } from "@/hooks/use-cms";
import { useProjects } from "@/hooks/use-projects";
import { DHARKOT_RIDGE } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Aarvana Estates" },
      {
        name: "description",
        content:
          "Rooted in nature, inspired by possibilities. Learn how Aarvana Estates LLP approaches places and living in Dehradun, Uttarakhand.",
      },
      { property: "og:title", content: "About Us — Aarvana Estates" },
      {
        property: "og:description",
        content: "Rooted in nature, inspired by possibilities — the Aarvana Estates philosophy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const pillars = [
  ["about.17", "about.18"],
  ["about.19", "about.20"],
  ["about.21", "about.22"],
] as const;

function About() {
  const upcoming = useProjects();
  const cms = useCms();
  const text = (key: keyof typeof aboutFields) => cms.copy[key] ?? aboutDefault(key, cms.dharkot.visible);
  const heading = text("about.1");
  const mainPhoto = cms.photos["about-who-main"];
  const widePhoto = cms.photos["about-who-small"];
  const projects = [
    ...(cms.dharkot.visible
      ? [
          {
            key: "dharkot-ridge",
            name: cms.dharkot.name || DHARKOT_RIDGE.name,
            location: DHARKOT_RIDGE.location,
            slug: null,
          },
        ]
      : []),
    ...upcoming.map((p) => ({ key: p.slug, name: p.name, location: p.location, slug: p.slug })),
  ];
  return (
    <div className="aarvana-about-motion">
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .aarvana-about-motion .aarvana-page-hero-content > * {
            animation: about-enter 900ms cubic-bezier(.2,.7,.2,1) both;
          }
          .aarvana-about-motion .aarvana-page-hero-content > :nth-child(2) { animation-delay: 140ms; }
          .aarvana-about-motion .aarvana-page-hero-content > :nth-child(3) { animation-delay: 280ms; }
          .aarvana-about-motion .about-pillar { transition: transform 350ms ease, border-color 350ms ease, background-color 350ms ease, opacity 650ms ease; }
          .aarvana-about-motion .about-pillar:hover { transform: translateY(-5px); border-color: currentColor; background-color: rgb(255 255 255 / .04); }
          .aarvana-about-motion .about-project-link { transition: padding-inline-start 300ms ease; }
          .aarvana-about-motion .about-project-link:hover, .aarvana-about-motion .about-project-link:focus-visible { padding-inline-start: 8px; }
          @keyframes about-enter { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
        }
      `}</style>
      <PageHero
        eyebrow={aboutHero[0]}
        title={aboutHero[1]}
        intro={aboutHero[2]}
        image={IMAGES.valleyView}
      />

      <section aria-labelledby="who-title">
        <div className="mx-auto grid max-w-[100rem] items-center gap-8 px-[5%] py-10 md:py-14 lg:grid-cols-[1.2fr_1fr] lg:gap-[4vw]">
          <Reveal className="relative aspect-[3/2] overflow-hidden rounded-xl lg:aspect-auto lg:min-h-[clamp(25rem,36vw,36rem)] lg:self-stretch">
            <Photo
              image={mainPhoto ? { ...IMAGES.balconyDawn, src: mainPhoto, srcSm: mainPhoto } : IMAGES.balconyDawn}
              className="absolute inset-0"
            />
          </Reveal>
          <Reveal delay={100} className="min-w-0 [overflow-wrap:anywhere]">
            <Eyebrow>
              {text("about.0")}
            </Eyebrow>
            <h2 id="who-title" className="mt-5 text-[clamp(2.6rem,4.6vw,5rem)] leading-[1.02] text-primary">
              {heading === aboutFields["about.1"].text ? (
                <>More than owning <em className="block text-gold-ink">a property.</em></>
              ) : heading}
            </h2>
            <p className="mt-6 text-base leading-relaxed sm:text-lg">
              {text("about.2")}
            </p>
            <p className="mt-4 text-base leading-relaxed sm:text-lg">
              {text("about.3")}
            </p>
            {projects.length > 0 && (
              <a href="#about-projects" className={`${btn.primary} mt-7`}>
                {text("about.15")} <ArrowUpRight className="size-5" aria-hidden="true" />
              </a>
            )}
          </Reveal>
        </div>
        {cms.dharkot.visible && (
          <Reveal>
            <Link
              to={DHARKOT_RIDGE.to}
              className="group relative isolate flex min-h-[clamp(19rem,24vw,30rem)] items-center overflow-hidden bg-primary text-primary-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold"
            >
              <Photo
                image={widePhoto ? { ...IMAGES.gardenPath, src: widePhoto, srcSm: widePhoto } : IMAGES.gardenPath}
                sizes="100vw"
                className="absolute inset-0 -z-20"
                imgClassName="motion-safe:group-hover:scale-[1.04]"
              />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-deep/95 via-forest-deep/45 to-transparent" />
              <span className="mx-auto block w-full max-w-[100rem] px-[5%] pt-10 pb-16">
                <span className="eyebrow text-gold">{text("about.16")}</span>
                <span className="mt-3 block max-w-[18ch] font-serif text-5xl leading-tight [overflow-wrap:anywhere] md:text-6xl">
                  {cms.dharkot.name || DHARKOT_RIDGE.name}
                </span>
                <span className="mt-4 grid size-12 place-items-center rounded-full border border-current transition-colors group-hover:bg-primary-foreground group-hover:text-primary">
                  <ArrowUpRight aria-hidden="true" />
                </span>
              </span>
            </Link>
          </Reveal>
        )}
      </section>

      <section className="section-y bg-primary text-primary-foreground">
        <div className="container-site">
          <Reveal className="max-w-3xl">
            <Eyebrow light>
              {text("about.4")}
            </Eyebrow>
            <h2 className="mt-7 text-4xl text-primary-foreground sm:text-5xl lg:text-6xl">
              {text("about.5")}{" "}
              <span className="italic text-gold">
                {text("about.6")}
              </span>
            </h2>
            <p className="mt-8 text-lg text-primary-foreground/85">
              {text("about.7")}
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {pillars.map(([title, detail], i) => (
              <Reveal
                key={title}
                delay={i * 100}
                className="about-pillar rounded-xl border border-primary-foreground/20 p-6 md:p-8"
              >
                <h3 className="text-3xl text-primary-foreground">{text(title)}</h3>
                <p className="mt-4 text-sm leading-relaxed text-primary-foreground/75">{text(detail)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="about-projects" className="section-y scroll-mt-24">
        <div className="container-site grid items-center gap-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20">
          <Reveal>
            <Photo image={IMAGES.stoneWalkway} className="aspect-[4/3] shadow-soft" />
          </Reveal>
          <Reveal delay={120}>
            <Eyebrow>
              {text("about.8")}
            </Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">
              {text("about.9")}
            </h2>
            {cms.dharkot.visible && (
              <p className="mt-6 text-muted-foreground">
                {text("about.23")}
              </p>
            )}
            <ul className="mt-10 border-t border-border">
              {projects.map((p) => {
                const inner = (
                  <>
                    <span>
                      <span className="block font-serif text-3xl text-primary">{p.name}</span>
                      <span className="eyebrow mt-1 block text-muted-foreground">{p.location}</span>
                    </span>
                    <ArrowRight
                      className="size-5 shrink-0 text-gold-ink transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </>
                );
                const cls =
                  "about-project-link group flex items-center justify-between gap-6 border-b border-border py-6";
                return (
                  <li key={p.key}>
                    {p.slug ? (
                      <Link to="/projects/$slug" params={{ slug: p.slug }} className={cls}>
                        {inner}
                      </Link>
                    ) : (
                      <Link to={DHARKOT_RIDGE.to} className={cls}>
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
            <Link to="/contact" className={`${btn.primary} mt-10`}>
              {text("about.10")}
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section-y bg-secondary">
        <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:gap-20">
          <Reveal>
            <Eyebrow>
              {text("about.11")}
            </Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">
              {text("about.12")}
            </h2>
            <p className="mt-6 text-muted-foreground">
              {text("about.13")}
            </p>
          </Reveal>
          <Reveal delay={120}>
            <dl className="border-t border-border">
              {company.map((c) => (
                <div
                  key={c.label}
                  className="grid gap-1 border-b border-border py-5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6"
                >
                  <dt className="eyebrow pt-1 text-muted-foreground">{c.label}</dt>
                  <dd className="font-serif text-2xl text-primary">{c.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs text-muted-foreground">
              {text("about.14")}
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
