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
      <section className="section-y">
        <div className="container-site grid gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-20">
          <Reveal>
            <Eyebrow>
              <CmsText id="contact.0" fallback={"Get in touch"} />
            </Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">
              <CmsText id="contact.1" fallback={"We would love to show you around."} />
            </h2>
            <ul className="mt-10 border-t border-border">
              <li className="border-b border-border py-6">
                <a
                  href={`https://wa.me/${cms.contact.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start gap-5"
                >
                  <MessageCircle
                    className="mt-1 size-5 shrink-0 text-gold-ink"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="eyebrow block text-muted-foreground">
                      <CmsText id="contact.2" fallback={"Project enquiry WhatsApp"} />
                    </span>
                    <span className="mt-1 block font-serif text-3xl text-primary transition-colors group-hover:text-gold-ink">
                      {cms.contact.phone}
                    </span>
                  </span>
                </a>
              </li>
              {insta && (
                <li className="border-b border-border py-6">
                  <a
                    href={safeLink(insta.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start gap-5"
                  >
                    <Instagram
                      className="mt-1 size-5 shrink-0 text-gold-ink"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                    <span>
                      <span className="eyebrow block text-muted-foreground">
                        <CmsText id="contact.3" fallback={"Instagram"} />
                      </span>
                      <span className="mt-1 block font-serif text-3xl text-primary transition-colors group-hover:text-gold-ink">
                        {insta.label}
                      </span>
                    </span>
                  </a>
                </li>
              )}
              <li className="flex items-start gap-5 border-b border-border py-6">
                <MapPin
                  className="mt-1 size-5 shrink-0 text-gold-ink"
                  strokeWidth={1.25}
                  aria-hidden="true"
                />
                <span>
                  <span className="eyebrow block text-muted-foreground">
                    <CmsText id="contact.4" fallback={"Region"} />
                  </span>
                  <span className="mt-1 block font-serif text-3xl text-primary">
                    {cms.contact.region}
                  </span>
                </span>
              </li>
              {cms.contact.email && (
                <li className="py-4">
                  <a href={"mailto:" + cms.contact.email}>{cms.contact.email}</a>
                </li>
              )}
              {cms.contact.hours && <li className="py-4">{cms.contact.hours}</li>}
              {cms.contact.address && <li className="py-4">{cms.contact.address}</li>}
              {safeLink(cms.contact.map) && (
                <li className="py-4">
                  <a href={safeLink(cms.contact.map)} target="_blank" rel="noreferrer">
                    View map
                  </a>
                </li>
              )}
            </ul>
            <p className="mt-8 text-sm text-muted-foreground">
              <CmsText
                id="contact.5"
                fallback={
                  "Please request the exact project pin and directions from the team before travelling to a site."
                }
              />
            </p>
          </Reveal>
          <Reveal delay={120}>
            <EnquiryForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
