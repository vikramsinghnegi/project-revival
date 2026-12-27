import { createFileRoute } from "@tanstack/react-router";

import { EnquiryForm } from "@/components/site/EnquiryForm";
import { Reveal } from "@/components/site/Reveal";
import { Disclaimer, Eyebrow } from "@/components/site/Section";
import { btn } from "@/components/site/styles";

export const Route = createFileRoute("/projects/aurelia-villa-thanno")({
  head: () => ({
    meta: [
      { title: "Aurelia Villa – Thanno | Aarvana Estates" },
      {
        name: "description",
        content:
          "Discover Aurelia Villa – Thanno by Aarvana Estates LLP. Contact the team for further information and project updates.",
      },
      { property: "og:title", content: "Aurelia Villa – Thanno | Aarvana Estates" },
      { property: "og:description", content: "Contact Aarvana Estates for further information and project updates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Aurelia,
});

const status = [
  { label: "Location", value: "Thanno" },
  { label: "Project visuals", value: "To be announced" },
  { label: "Configuration & areas", value: "To be announced" },
  { label: "Amenities & plot details", value: "To be announced" },
  { label: "Pricing & availability", value: "On enquiry" },
];

function Aurelia() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-primary">
        <span
          className="pointer-events-none absolute -right-8 -top-24 -z-10 select-none font-serif text-[22rem] leading-none text-primary-foreground/5 md:text-[38rem]"
          aria-hidden="true"
        >
          A
        </span>
        <div className="container-site fade-up flex min-h-[62svh] flex-col justify-end pb-14 pt-32 md:pb-20">
          <Eyebrow light>Thanno • By Aarvana Estates LLP</Eyebrow>
          <h1 className="mt-6 text-6xl text-primary-foreground sm:text-7xl lg:text-8xl">
            Aurelia Villa
            <span className="block italic text-gold">Thanno</span>
          </h1>
          <p className="mt-6 max-w-xl text-base text-primary-foreground/85 md:text-lg">
            Discover Aurelia Villa – Thanno. Contact Aarvana Estates for further information and project updates.
          </p>
          <div className="mt-9">
            <a href="#enquire" className={btn.gold}>
              Enquire for Project Details
            </a>
          </div>
        </div>
      </section>

      <section id="enquire" className="section-y scroll-mt-20">
        <div className="container-site grid gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-20">
          <Reveal>
            <Eyebrow>Project details</Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">More to share, soon.</h2>
            <p className="mt-8 text-lg text-foreground/85">
              Project information and approved visuals for Aurelia Villa – Thanno are being prepared. Speak to the team
              for the latest details.
            </p>
            <dl className="mt-10 border-t border-border">
              {status.map((s) => (
                <div key={s.label} className="flex items-baseline justify-between gap-6 border-b border-border py-4">
                  <dt className="eyebrow text-muted-foreground">{s.label}</dt>
                  <dd className="text-right font-serif text-2xl text-primary">{s.value}</dd>
                </div>
              ))}
            </dl>
            <Disclaimer className="mt-8">
              No project visuals are shown on this page yet. Images elsewhere on this website depict Dharkot Ridge and do
              not represent Aurelia Villa – Thanno.
            </Disclaimer>
          </Reveal>
          <Reveal delay={120}>
            <EnquiryForm defaultProject="aurelia-villa-thanno" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
