import { useCms } from "@/hooks/use-cms";
import { safeLink } from "@/lib/cms";
import { CmsText } from "@/components/site/CmsText";
import { createFileRoute } from "@tanstack/react-router";
import { Instagram, MapPin, MessageCircle } from "lucide-react";

import { EnquiryForm } from "@/components/site/EnquiryForm";
import { Reveal } from "@/components/site/Reveal";
import { Eyebrow, PageHero } from "@/components/site/Section";
import { IMAGES } from "@/lib/images";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us & Site Visits — Aarvana Estates" },
      {
        name: "description",
        content:
          "Connect with Aarvana Estates LLP to learn about Dharkot Ridge and Aurelia Villa – Thanno, and request a site visit over WhatsApp.",
      },
      { property: "og:title", content: "Contact Us & Site Visits — Aarvana Estates" },
      {
        property: "og:description",
        content: "Your next chapter begins here. Request a site visit with Aarvana Estates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

const tile =
  "min-w-0 rounded-xl border border-border bg-card p-3.5 transition-colors duration-300 hover:border-gold sm:p-4";
const badge = "flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-gold";
const small =
  "min-w-0 rounded-xl border border-border bg-card px-4 py-3 text-sm leading-relaxed wrap-break-word";

function Contact() {
  const cms = useCms();
  const insta = cms.social.find((s) => s.label === "Instagram" && s.enabled && safeLink(s.url));
  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Your Next Chapter Begins Here."
        intro="Connect with Aarvana Estates to learn about our projects and request a site visit."
        image={IMAGES.gatePeaks}
      />
      <section className="aarvana-contact-layout py-10 sm:py-14 lg:py-16">
        <div className="container-site grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <Reveal className="min-w-0">
            <Eyebrow>
              <CmsText id="contact.0" fallback={"Get in touch"} />
            </Eyebrow>
            <h2 className="mt-4 text-4xl leading-[1.08] sm:text-5xl">
              <CmsText id="contact.1" fallback={"We would love to show you around."} />
            </h2>
            <ul className="mt-5 grid gap-2.5">
              <li className={tile}>
                <a
                  href={`https://wa.me/${cms.contact.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex min-w-0 items-center gap-3"
                >
                  <span className={badge}>
                    <MessageCircle className="size-5" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 wrap-break-word">
                    <span className="block text-xs font-semibold text-muted-foreground">
                      <CmsText id="contact.2" fallback={"Project enquiry WhatsApp"} />
                    </span>
                    <span className="mt-0.5 block font-serif text-xl leading-tight text-primary sm:text-2xl transition-colors group-hover:text-gold-ink">
                      {cms.contact.phone}
                    </span>
                  </span>
                </a>
              </li>
              {insta && (
                <li className={tile}>
                  <a
                    href={safeLink(insta.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex min-w-0 items-center gap-3"
                  >
                    <span className={badge}>
                      <Instagram className="size-5" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 wrap-break-word">
                      <span className="block text-xs font-semibold text-muted-foreground">
                        <CmsText id="contact.3" fallback={"Instagram"} />
                      </span>
                      <span className="mt-0.5 block font-serif text-xl leading-tight text-primary sm:text-2xl transition-colors group-hover:text-gold-ink">
                        {insta.label}
                      </span>
                    </span>
                  </a>
                </li>
              )}
              <li className={`${tile} flex min-w-0 items-center gap-3`}>
                <span className={badge}>
                  <MapPin className="size-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="min-w-0 wrap-break-word">
                  <span className="block text-xs font-semibold text-muted-foreground">
                    <CmsText id="contact.4" fallback={"Region"} />
                  </span>
                  <span className="mt-0.5 block font-serif text-xl leading-tight text-primary sm:text-2xl">
                    {cms.contact.region}
                  </span>
                </span>
              </li>
              {cms.contact.email && (
                <li className={small}>
                  <a href={"mailto:" + cms.contact.email}>{cms.contact.email}</a>
                </li>
              )}
              {cms.contact.hours && <li className={small}>{cms.contact.hours}</li>}
              {cms.contact.address && <li className={small}>{cms.contact.address}</li>}
              {safeLink(cms.contact.map) && (
                <li className={small}>
                  <a href={safeLink(cms.contact.map)} target="_blank" rel="noreferrer">
                    View map
                  </a>
                </li>
              )}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              <CmsText
                id="contact.5"
                fallback={
                  "Please request the exact project pin and directions from the team before travelling to a site."
                }
              />
            </p>
          </Reveal>
          <Reveal delay={120} className="min-w-0">
            <EnquiryForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
