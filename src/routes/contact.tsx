import { createFileRoute } from "@tanstack/react-router";
import { Instagram, MapPin, MessageCircle } from "lucide-react";

import { EnquiryForm } from "@/components/site/EnquiryForm";
import { Reveal } from "@/components/site/Reveal";
import { Eyebrow, PageHero } from "@/components/site/Section";
import { IMAGES } from "@/lib/images";
import { SITE } from "@/lib/site";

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
      { property: "og:description", content: "Your next chapter begins here. Request a site visit with Aarvana Estates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

function Contact() {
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
            <Eyebrow>Get in touch</Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">We would love to show you around.</h2>
            <ul className="mt-10 border-t border-border">
              <li className="border-b border-border py-6">
                <a href={`https://wa.me/${SITE.whatsappNumber}`} target="_blank" rel="noreferrer" className="group flex items-start gap-5">
                  <MessageCircle className="mt-1 size-5 shrink-0 text-gold-ink" strokeWidth={1.25} aria-hidden="true" />
                  <span>
                    <span className="eyebrow block text-muted-foreground">Project enquiry WhatsApp</span>
                    <span className="mt-1 block font-serif text-3xl text-primary transition-colors group-hover:text-gold-ink">
                      {SITE.whatsappDisplay}
                    </span>
                  </span>
                </a>
              </li>
              <li className="border-b border-border py-6">
                <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" className="group flex items-start gap-5">
                  <Instagram className="mt-1 size-5 shrink-0 text-gold-ink" strokeWidth={1.25} aria-hidden="true" />
                  <span>
                    <span className="eyebrow block text-muted-foreground">Instagram</span>
                    <span className="mt-1 block font-serif text-3xl text-primary transition-colors group-hover:text-gold-ink">
                      {SITE.instagramHandle}
                    </span>
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-5 border-b border-border py-6">
                <MapPin className="mt-1 size-5 shrink-0 text-gold-ink" strokeWidth={1.25} aria-hidden="true" />
                <span>
                  <span className="eyebrow block text-muted-foreground">Region</span>
                  <span className="mt-1 block font-serif text-3xl text-primary">{SITE.region}</span>
                </span>
              </li>
            </ul>
            <p className="mt-8 text-sm text-muted-foreground">
              Please request the exact project pin and directions from the team before travelling to a site.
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
