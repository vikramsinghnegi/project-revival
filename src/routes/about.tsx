import { CmsText } from "@/components/site/CmsText";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Photo } from "@/components/site/Photo";
import { Reveal } from "@/components/site/Reveal";
import { Eyebrow, PageHero } from "@/components/site/Section";
import { btn } from "@/components/site/styles";
import { IMAGES } from "@/lib/images";
import { useCms } from "@/hooks/use-cms";
import { useProjects } from "@/hooks/use-projects";
import { COMPANY, DHARKOT_RIDGE, SITE } from "@/lib/site";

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
  {
    title: "Belonging",
    text: "Places that connect people with their surroundings, so home feels like part of the landscape.",
  },
  {
    title: "Tranquillity",
    text: "Space to breathe: quieter mornings, unhurried evenings and time spent outside.",
  },
  {
    title: "Possibility",
    text: "A setting that reflects your aspirations and the lifestyle you envision.",
  },
];

const company = [
  { label: "Legal name", value: SITE.legalName },
  { label: "LLPIN", value: COMPANY.llpin },
  { label: "Business", value: COMPANY.business },
  { label: "Registered office", value: COMPANY.registeredOffice },
];

function About() {
  const upcoming = useProjects();
  const cms = useCms();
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
    <>
      <PageHero
        eyebrow="About Aarvana"
        title="Rooted in Nature. Inspired by Possibilities."
        intro="A Dehradun-based real estate practice built around a simple idea: nature meets luxury."
        image={IMAGES.valleyView}
      />

      <section className="section-y">
        <div className="container-site aarvana-about-grid">
          <Reveal>
            <Eyebrow>
              <CmsText id="about.0" fallback={"Who we are"} />
            </Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">
              <CmsText id="about.1" fallback={"More than owning a property."} />
            </h2>
            <p className="mt-8 text-lg text-foreground/85">
              <CmsText
                id="about.2"
                fallback={
                  "At Aarvana Estates, we believe real estate is about more than owning a property. It is about discovering a place that reflects your aspirations and brings you closer to the lifestyle you envision."
                }
              />
            </p>
            <p className="mt-5 text-muted-foreground">
              <CmsText
                id="about.3"
                fallback={
                  "Our projects sit in the hills around Dehradun, Uttarakhand, where forest, terraced gardens and mountain light set the pace of the day."
                }
              />
            </p>
          </Reveal>
          <Reveal delay={120} className="aarvana-about-art">
            <Photo image={IMAGES.balconyDawn} className="aarvana-about-main shadow-soft" />
            <Photo
              image={IMAGES.gardenPath}
              className="aarvana-about-inset shadow-soft"
              sizes="(min-width: 640px) 260px, 45vw"
            />
          </Reveal>
        </div>
      </section>

      <section className="section-y bg-primary text-primary-foreground">
        <div className="container-site">
          <Reveal className="max-w-3xl">
            <Eyebrow light>
              <CmsText id="about.4" fallback={"The Aarvana Philosophy"} />
            </Eyebrow>
            <h2 className="mt-7 text-4xl text-primary-foreground sm:text-5xl lg:text-6xl">
              <CmsText id="about.5" fallback={"A Different Perspective"} />{" "}
              <span className="italic text-gold">
                <CmsText id="about.6" fallback={"on Living."} />
              </span>
            </h2>
            <p className="mt-8 text-lg text-primary-foreground/85">
              <CmsText
                id="about.7"
                fallback={
                  "We believe meaningful spaces connect people with their surroundings, offering a sense of belonging, tranquillity and possibility."
                }
              />
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal
                key={p.title}
                delay={i * 100}
                className="rounded-xl border border-primary-foreground/20 p-6 md:p-8"
              >
                <h3 className="text-3xl text-primary-foreground">{p.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-primary-foreground/75">{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-site grid items-center gap-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20">
          <Reveal>
            <Photo image={IMAGES.stoneWalkway} className="aspect-[4/3] shadow-soft" />
          </Reveal>
          <Reveal delay={120}>
            <Eyebrow>
              <CmsText id="about.8" fallback={"Our projects"} />
            </Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">
              <CmsText id="about.9" fallback={"Addresses in the Dehradun hills."} />
            </h2>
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
                  "group flex items-center justify-between gap-6 border-b border-border py-6";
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
              <CmsText id="about.10" fallback={"Schedule a Site Visit"} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section-y bg-secondary">
        <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:gap-20">
          <Reveal>
            <Eyebrow>
              <CmsText id="about.11" fallback={"The company"} />
            </Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">
              <CmsText id="about.12" fallback={"Aarvana Estates LLP"} />
            </h2>
            <p className="mt-6 text-muted-foreground">
              <CmsText
                id="about.13"
                fallback={"A limited liability partnership based in Dehradun, Uttarakhand."}
              />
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
              <CmsText
                id="about.14"
                fallback={"Company particulars as listed in public company records."}
              />
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
