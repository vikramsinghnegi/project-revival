import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Photo } from "@/components/site/Photo";
import { Reveal } from "@/components/site/Reveal";
import { Eyebrow, PageHero } from "@/components/site/Section";
import { btn } from "@/components/site/styles";
import { IMAGES, LOGO_URL } from "@/lib/images";
import { PROJECTS } from "@/lib/site";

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
      { property: "og:description", content: "Rooted in nature, inspired by possibilities — the Aarvana Estates philosophy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const pillars = [
  { title: "Belonging", text: "Places that connect people with their surroundings, so home feels like part of the landscape." },
  { title: "Tranquillity", text: "Space to breathe: quieter mornings, unhurried evenings and time spent outside." },
  { title: "Possibility", text: "A setting that reflects your aspirations and the lifestyle you envision." },
];

function About() {
  return (
    <>
      <PageHero
        eyebrow="About Aarvana"
        title="Rooted in Nature. Inspired by Possibilities."
        intro="A Dehradun-based real estate practice built around a simple idea: nature meets luxury."
        image={IMAGES.valleyView}
      />

      <section className="section-y">
        <div className="container-site grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <Reveal>
            <Eyebrow>Who we are</Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">More than owning a property.</h2>
            <p className="mt-8 text-lg text-foreground/85">
              At Aarvana Estates, we believe real estate is about more than owning a property. It is about discovering a
              place that reflects your aspirations and brings you closer to the lifestyle you envision.
            </p>
            <p className="mt-5 text-muted-foreground">
              Our projects sit in the hills around Dehradun, Uttarakhand, where forest, terraced gardens and mountain
              light set the pace of the day.
            </p>
          </Reveal>
          <Reveal delay={120} className="flex justify-center bg-card p-10 shadow-soft md:p-16">
            <img
              src={LOGO_URL}
              alt="Aarvana Estate LLP logo — Rooted in Dehradun, built for tomorrow"
              width={900}
              height={798}
              loading="lazy"
              className="h-auto w-full max-w-sm"
            />
          </Reveal>
        </div>
      </section>

      <section className="section-y bg-primary text-primary-foreground">
        <div className="container-site">
          <Reveal className="max-w-3xl">
            <Eyebrow light>The Aarvana Philosophy</Eyebrow>
            <h2 className="mt-7 text-4xl text-primary-foreground sm:text-5xl lg:text-6xl">
              A Different Perspective <span className="italic text-gold">on Living.</span>
            </h2>
            <p className="mt-8 text-lg text-primary-foreground/85">
              We believe meaningful spaces connect people with their surroundings, offering a sense of belonging,
              tranquillity and possibility.
            </p>
          </Reveal>
          <div className="mt-16 grid gap-px bg-primary-foreground/15 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 100} className="bg-primary p-8 md:p-10">
                <p className="eyebrow text-gold">0{i + 1}</p>
                <h3 className="mt-5 text-3xl text-primary-foreground">{p.title}</h3>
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
            <Eyebrow>Our projects</Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">Two addresses in the Dehradun hills.</h2>
            <ul className="mt-10 border-t border-border">
              {PROJECTS.map((p) => (
                <li key={p.id}>
                  <Link to={p.to} className="group flex items-center justify-between gap-6 border-b border-border py-6">
                    <span>
                      <span className="block font-serif text-3xl text-primary">{p.name}</span>
                      <span className="eyebrow mt-1 block text-muted-foreground">{p.location}</span>
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-gold-ink transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/contact" className={`${btn.primary} mt-10`}>
              Schedule a Site Visit
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
