import { imageSrcSet } from "@/lib/image-url";
import { dharkotMedia } from "@/lib/dharkot-media";
import { safeImage } from "@/lib/cms";
import { cmsQuery } from "@/lib/cms.functions";
import { useCms, useCopy, usePhoto } from "@/hooks/use-cms";
import {
  orderedSections,
  ProjectContent,
  ProjectDetailsWorkspace,
} from "@/components/site/CmsBlocks";
import { CmsText } from "@/components/site/CmsText";
import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  DoorOpen,
  Flower2,
  Home,
  Layers,
  Mountain,
  Trees,
  Waves,
  Map as MapIcon,
} from "lucide-react";

import { EnquiryForm } from "@/components/site/EnquiryForm";
import { ArtistLabel, Photo } from "@/components/site/Photo";
import { Reveal } from "@/components/site/Reveal";
import { Disclaimer, Eyebrow, PageHero } from "@/components/site/Section";
import { btn } from "@/components/site/styles";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CONNECTIVITY_MAP, IMAGES } from "@/lib/images";
import { DHARKOT_DISTANCES } from "@/lib/site";

export const Route = createFileRoute("/projects/dharkot-ridge")({
  loader: async ({ context }) => {
    const c = await context.queryClient.ensureQueryData(cmsQuery);
    if (!c.dharkot.visible) throw notFound();
    return c.projects["dharkot-ridge"] ?? null;
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title:
          loaderData?.seoTitle ||
          "Dharkot Ridge — Proposed 3 BHK Villas in Dharkot, Dehradun | Aarvana Estates",
      },
      {
        name: "description",
        content:
          loaderData?.seoDescription ||
          "Dharkot Ridge by Aarvana Estates LLP: a proposed development of independent three-bedroom villas with private pools, gardens and space to slow down in Dharkot, Dehradun.",
      },
      {
        property: "og:title",
        content: "Dharkot Ridge — A little closer to nature. A world of your own.",
      },
      {
        property: "og:description",
        content:
          "Proposed independent 3 BHK villas with private outdoor living in Dharkot, Dehradun.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DharkotRidge,
});

const features = [
  { icon: Home, title: "Configuration", text: "Proposed independent 3 BHK villas." },
  { icon: Waves, title: "Private pool", text: "Proposed private plunge pool with each villa." },
  {
    icon: Flower2,
    title: "Outdoor living",
    text: "Proposed private landscaped garden and sit-out.",
  },
  {
    icon: Layers,
    title: "Architecture",
    text: "Stone and timber character, slate-style pitched roofs and balconies.",
  },
  {
    icon: Trees,
    title: "Shared landscape",
    text: "Proposed landscaped spaces, walking paths and gazebo seating.",
  },
  {
    icon: Mountain,
    title: "Environment",
    text: "Forest hillside and terraced gardens. Mountain views are shown in concept visuals and are not guaranteed.",
  },
  {
    icon: MapIcon,
    title: "Master plan",
    text: "Conceptual terraced layout with road access. Final plot count and layout are to be confirmed.",
  },
  {
    icon: DoorOpen,
    title: "Access concept",
    text: "Gated entrance, approach road and parking as depicted. Site conditions are to be confirmed.",
  },
];

const distances = DHARKOT_DISTANCES;

// From the Dharkot Ridge project website named in the brief.
const visitNotes = [
  { title: "Choose a time that suits you.", text: "All visit times are in India Standard Time." },
  {
    title: "Speak directly with the team.",
    text: "Receive directions and an appointment confirmation on WhatsApp.",
  },
  { title: "Visit with clarity.", text: "This is a site visit request, with no payment required." },
];

const faqs = [
  {
    q: "What is proposed at Dharkot Ridge?",
    a: "The current concept includes independent 3 BHK villas with private pools, gardens and sit-outs, together with shared landscaped spaces. Ask the team for the latest layout and specifications.",
  },
  {
    q: "Can I receive pricing and floor plans?",
    a: "Yes. Use the WhatsApp enquiry to request current pricing, plot and built-up areas, villa plans and availability directly from the project team.",
  },
  {
    q: "Is my preferred site visit time guaranteed?",
    a: "No. The form sends your preferred time as a request. The team will confirm the appointment and share the exact project pin before you travel.",
  },
  {
    q: "Are the images actual site photographs?",
    a: "No. The images are artist impressions of the proposed development. They illustrate design ideas and do not represent completed construction, actual surroundings or assured views.",
  },
  {
    q: "Where can I check project approvals and documentation?",
    a: "Request the current sanctioned plans, title documents, applicable registrations and approval status from the team before making a purchase decision. No approval or completion status is represented on this website.",
  },
];

const checklist = [
  "Request the exact project pin and directions before travel.",
  "Walk through the proposed villa layout.",
  "Understand parking, access and site levels.",
  "Discuss current pricing and specifications.",
  "Request title and approval documentation.",
];

function DharkotRidge() {
  const cms = useCms();
  const copy = useCopy();
  const resolveImage = usePhoto();
  const workspace = cms.projects["dharkot-ridge"]?.workspace;
  const photo = (key: (typeof import("@/lib/project-workspace").dharkotPhotoKeys)[number]) => ({
    image: IMAGES[key],
    override: {
      url: workspace?.values?.["photo-" + key],
      alt: workspace?.values?.["photo-" + key + "Alt"],
    },
  });
  const media = dharkotMedia(workspace?.values);
  const mapImage = media.map(resolveImage(CONNECTIVITY_MAP));
  const entrance = media.entrance(resolveImage(IMAGES.entranceRoad));
  const showImages = mapImage.visible || entrance.visible;
  const cover = safeImage(workspace?.values?.["cover"]);
  const order = [...cms.dharkotOrder];
  if (!order.includes("workspace")) {
    const beforeVisit = order.indexOf("visit");
    order.splice(beforeVisit < 0 ? order.length : beforeVisit, 0, "workspace");
  }
  if (!cms.dharkot.visible)
    return <div className="container-site py-32 text-center">Project currently unavailable.</div>;
  return (
    <>
      {orderedSections(order, cms.dharkotHidden, {
        hero: (
          <PageHero
            background={media}
            eyebrow={
              workspace?.values["heroLocation"] ||
              "Dharkot, Dehradun, Uttarakhand • By Aarvana Estates LLP"
            }
            title={workspace?.values["heroTitle"] || "A little closer to nature. A world of your own."}
            intro={
              workspace?.values["heroSummary"] ||
              "Discover Dharkot Ridge, a proposed development of independent three-bedroom villas with private outdoor living, gardens and space to slow down."
            }
            image={cover ? { src: cover, srcSm: cover, alt: cms.dharkot.name } : IMAGES.villaPool}
          >
            {workspace?.values["heroStatus"] && (
              <p className="mt-4 text-xs text-gold">{workspace.values["heroStatus"]}</p>
            )}
            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <a href="#visit" className={btn.gold}>
                <CmsText id="projects.dharkot-ridge.0" fallback={"Schedule a Site Visit"} />
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a href="#location" className={btn.outlineLight}>
                <CmsText id="projects.dharkot-ridge.1" fallback={"Location & Connectivity"} />
              </a>
            </div>
          </PageHero>
        ),
        overview: (
          <section className="section-y">
            <div className="container-site">
              <Reveal className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
                <div>
                  <Eyebrow>
                    <CmsText id="projects.dharkot-ridge.2" fallback={"Project overview"} />
                  </Eyebrow>
                  <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
                    <CmsText id="projects.dharkot-ridge.3" fallback={"Dharkot Ridge"} />
                  </h2>
                </div>
                <p className="self-end text-lg text-foreground/85">
                  <CmsText
                    id="projects.dharkot-ridge.4"
                    fallback={
                      "Independent stone-and-timber villas on a forested hillside, each imagined with its own pool, garden and sit-out, and shared landscaped spaces to walk, gather and linger."
                    }
                  />
                </p>
              </Reveal>

              <div className="mt-16 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
                {features.map((f, i) => (
                  <Reveal
                    key={copy("dharkot.feature." + f.title, f.title)}
                    delay={(i % 4) * 80}
                    className="h-full bg-background p-7 md:p-8"
                  >
                    <f.icon
                      className="size-6 text-gold-ink"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                    <h3 className="mt-6 text-2xl">{copy("dharkot.feature." + f.title, f.title)}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {copy("dharkot.feature.text." + f.title, f.text)}
                    </p>
                  </Reveal>
                ))}
              </div>
              <Disclaimer className="mt-8 max-w-3xl">
                <CmsText
                  id="projects.dharkot-ridge.5"
                  fallback={
                    "All features are proposals, not promises. Final design, areas, amenities, feasibility, approvals, availability and pricing require confirmation."
                  }
                />
              </Disclaimer>
            </div>
          </section>
        ),
        interiors: (
          <section className="section-y bg-secondary">
            <div className="container-site grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
              <Reveal className="grid grid-cols-5 gap-4">
                <Photo
                  {...photo("masterSuite")}
                  className="col-span-5 aspect-[16/10] shadow-soft"
                />
                <Photo
                  {...photo("livingDoors")}
                  sizes="(min-width: 1024px) 30vw, 60vw"
                  label={false}
                  className="col-span-3 aspect-[4/3]"
                />
                <Photo
                  {...photo("balconyDawn")}
                  sizes="(min-width: 1024px) 20vw, 40vw"
                  label={false}
                  className="col-span-2 aspect-auto"
                  imgClassName="object-[75%_center]"
                />
              </Reveal>
              <Reveal delay={120}>
                <Eyebrow>
                  <CmsText id="projects.dharkot-ridge.6" fallback={"The villa"} />
                </Eyebrow>
                <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
                  <CmsText id="projects.dharkot-ridge.7" fallback={"A home with"} />{" "}
                  <span className="italic text-gold-ink">
                    <CmsText id="projects.dharkot-ridge.8" fallback={"space to breathe."} />
                  </span>
                </h2>
                <p className="mt-8 text-lg text-foreground/85">
                  <CmsText
                    id="projects.dharkot-ridge.9"
                    fallback={
                      "A quieter morning, an unhurried evening in the garden, and a place for family to come together with the privacy of an independent home."
                    }
                  />
                </p>
                <p className="mt-6 text-xs text-muted-foreground">
                  <CmsText
                    id="projects.dharkot-ridge.10"
                    fallback={"Interior views are artist impressions of proposed villas."}
                  />
                </p>
              </Reveal>
            </div>
          </section>
        ),
        lifestyle: (
          <section className="section-y">
            <div className="container-site">
              <Reveal className="mx-auto max-w-3xl text-center">
                <Eyebrow className="justify-center">
                  <CmsText id="projects.dharkot-ridge.11" fallback={"Outdoor living"} />
                </Eyebrow>
                <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
                  <CmsText id="projects.dharkot-ridge.12" fallback={"Less rush."} />{" "}
                  <span className="italic text-gold-ink">
                    <CmsText id="projects.dharkot-ridge.13" fallback={"More everyday rituals."} />
                  </span>
                </h2>
                <p className="mt-8 text-lg text-foreground/85">
                  <CmsText
                    id="projects.dharkot-ridge.14"
                    fallback={
                      "Explore the proposed private pool, garden and shared outdoor spaces designed around time spent outside."
                    }
                  />
                </p>
              </Reveal>
              <div className="mt-14 grid gap-5 md:grid-cols-12">
                <Reveal className="md:col-span-7">
                  <Photo
                    {...photo("poolsideMist")}
                    sizes="(min-width: 768px) 58vw, 100vw"
                    className="aspect-[16/10]"
                  />
                </Reveal>
                <Reveal delay={100} className="md:col-span-5">
                  <Photo
                    {...photo("hammock")}
                    sizes="(min-width: 768px) 42vw, 100vw"
                    label={false}
                    className="aspect-[16/10] md:h-full md:aspect-auto"
                  />
                </Reveal>
                <Reveal className="md:col-span-4">
                  <Photo
                    {...photo("picnic")}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    label={false}
                    className="aspect-[4/3]"
                  />
                </Reveal>
                <Reveal delay={100} className="md:col-span-4">
                  <Photo
                    {...photo("fireside")}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    label={false}
                    className="aspect-[4/3]"
                  />
                </Reveal>
                <Reveal delay={200} className="md:col-span-4">
                  <Photo
                    {...photo("gardenPathVillas")}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    label={false}
                    className="aspect-[4/3]"
                  />
                </Reveal>
              </div>
            </div>
          </section>
        ),
        masterplan: (
          <section className="section-y bg-primary text-primary-foreground">
            <div className="container-site">
              <Reveal className="grid gap-8 lg:grid-cols-2 lg:gap-20">
                <div>
                  <Eyebrow light>
                    <CmsText id="projects.dharkot-ridge.15" fallback={"Conceptual master plan"} />
                  </Eyebrow>
                  <h2 className="mt-7 text-4xl text-primary-foreground sm:text-5xl lg:text-6xl">
                    <CmsText id="projects.dharkot-ridge.16" fallback={"The ridge, from above."} />
                  </h2>
                </div>
                <p className="self-end text-primary-foreground/80">
                  <CmsText
                    id="projects.dharkot-ridge.17"
                    fallback={
                      "A terraced layout with a loop road, a gated arrival and shared lawn at its heart. This aerial is a conceptual reference only; the final plot count and layout are unconfirmed."
                    }
                  />
                </p>
              </Reveal>
              <Reveal className="mt-14">
                <Photo
                  {...photo("masterplanAerial")}
                  sizes="100vw"
                  labelText="Conceptual aerial • Layout indicative"
                  className="aspect-[16/9]"
                />
              </Reveal>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <Reveal>
                  <Photo {...photo("masterplanReverse")} label={false} className="aspect-[16/9]" />
                </Reveal>
                <Reveal delay={100}>
                  <Photo {...photo("villasSunrise")} label={false} className="aspect-[16/9]" />
                </Reveal>
              </div>
            </div>
          </section>
        ),
        location: (
          <section id="location" className="section-y scroll-mt-20">
            <div className="container-site">
              <div className={showImages ? "grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20" : "mx-auto max-w-3xl"}>
                <Reveal>
                  <Eyebrow>
                    <CmsText
                      id="projects.dharkot-ridge.18"
                      fallback={"Accessibility & connectivity"}
                    />
                  </Eyebrow>
                  <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
                    <CmsText id="projects.dharkot-ridge.19" fallback={"Rooted in Dharkot."} />{" "}
                    <span className="italic text-gold-ink">
                      <CmsText id="projects.dharkot-ridge.20" fallback={"Connected to Dehradun."} />
                    </span>
                  </h2>
                  <p className="mt-8 text-lg text-foreground/85">
                    <CmsText
                      id="projects.dharkot-ridge.21"
                      fallback={
                        "Experience the surroundings for yourself. Arrange a site visit with the project team to understand the approach road, terrain and neighbourhood."
                      }
                    />
                  </p>
                  <dl className="mt-10 border-t border-border">
                    {distances.map((d) => (
                      <div
                        key={copy("dharkot.place." + d.id, d.place)}
                        className="grid gap-2 border-b border-border py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-5"
                      >
                        <dt className="text-foreground/85">
                          {copy("dharkot.place." + d.id, d.place)}
                        </dt>
                        <dd className="shrink-0 font-serif text-3xl text-primary">
                          <span className="mr-1 text-base text-muted-foreground">
                            <CmsText id="projects.dharkot-ridge.22" fallback={"approx."} />
                          </span>
                          {copy("dharkot.distance." + d.id, d.distance)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <Disclaimer className="mt-6">
                    <CmsText
                      id="projects.dharkot-ridge.23"
                      fallback={
                        "Distances are developer estimates, not independently verified and not guaranteed journey times. Confirm route distances and the exact project pin before travelling."
                      }
                    />
                  </Disclaimer>
                </Reveal>
                {showImages && <Reveal delay={120} className="space-y-5">
                  {mapImage.visible && <figure className="relative overflow-hidden bg-primary">
                    <img
                      src={mapImage.src}
                      srcSet={imageSrcSet(mapImage.src, mapImage.srcSm, 1920)}
                      sizes="(min-width: 1024px) 55vw, 100vw"
                      alt={mapImage.alt}
                      width={1920}
                      height={1080}
                      loading="lazy"
                      className="h-auto w-full"
                    />
                    <ArtistLabel imageSrc={mapImage.src} />
                  </figure>}
                  {entrance.visible && (
                    <figure className="relative overflow-hidden">
                      <img src={entrance.src} srcSet={imageSrcSet(entrance.src, entrance.srcSm)}
                        alt={entrance.alt} loading="lazy" sizes="(min-width: 1024px) 55vw, 100vw"
                        className="aspect-video w-full object-cover" />
                      <ArtistLabel imageSrc={entrance.src} />
                    </figure>
                  )}
                </Reveal>}
              </div>
            </div>
          </section>
        ),
        workspace: <ProjectDetailsWorkspace slug="dharkot-ridge" />,
        visit: (
          <section id="visit" className="section-y scroll-mt-20 bg-secondary">
            <div className="container-site grid gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-20">
              <Reveal>
                <Eyebrow>
                  <CmsText id="projects.dharkot-ridge.24" fallback={"Site visit"} />
                </Eyebrow>
                <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
                  <CmsText id="projects.dharkot-ridge.25" fallback={"See it for yourself."} />
                </h2>
                <p className="mt-8 text-lg text-foreground/85">
                  <CmsText
                    id="projects.dharkot-ridge.26"
                    fallback={"A short checklist to make the most of your visit."}
                  />
                </p>
                <ul className="mt-8 space-y-4">
                  {checklist.map((c) => (
                    <li key={c} className="flex gap-4">
                      <Check className="mt-1 size-4 shrink-0 text-gold-ink" aria-hidden="true" />
                      <span className="text-foreground/85">{c}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={120}>
                <EnquiryForm />
              </Reveal>
            </div>
          </section>
        ),
        questions: (
          <section id="questions" className="section-y scroll-mt-20">
            <div className="container-site grid gap-10 md:gap-14">
              <Reveal>
                <Eyebrow>
                  <CmsText id="projects.dharkot-ridge.27" fallback={"Before you visit"} />
                </Eyebrow>
                <h2 className="mt-7 text-4xl sm:text-5xl lg:text-6xl">
                  <CmsText id="projects.dharkot-ridge.28" fallback={"A few things to know."} />
                </h2>
                <ul className="mt-10 grid gap-6 md:grid-cols-3">
                  {visitNotes.map((n) => (
                    <li
                      key={copy("dharkot.note." + n.title, n.title)}
                      className="border-l border-gold pl-5 md:border-l-0 md:border-t md:pl-0 md:pt-5"
                    >
                      <p className="font-serif text-2xl text-primary">
                        {copy("dharkot.note." + n.title, n.title)}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {copy("dharkot.note.text." + n.title, n.text)}
                      </p>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={120}>
                <Accordion type="single" collapsible className="border-t border-border">
                  {faqs.map((f) => (
                    <AccordionItem
                      key={copy("dharkot.faq." + f.q, f.q)}
                      value={copy("dharkot.faq." + f.q, f.q)}
                      className="border-b border-border"
                    >
                      <AccordionTrigger className="cursor-pointer py-6 text-left font-serif text-2xl font-medium text-primary hover:no-underline md:text-3xl">
                        {copy("dharkot.faq." + f.q, f.q)}
                      </AccordionTrigger>
                      <AccordionContent className="max-w-2xl pb-7 text-base leading-relaxed text-foreground/80">
                        {copy("dharkot.answer." + f.q, f.a)}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </Reveal>
            </div>
          </section>
        ),
      })}
      <ProjectContent slug="dharkot-ridge" />
    </>
  );
}
