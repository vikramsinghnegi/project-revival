import { createFileRoute } from "@tanstack/react-router";

import { Eyebrow } from "@/components/site/Section";
import { DISCLAIMER, SITE } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy & Project Disclosures — Aarvana Estates" },
      {
        name: "description",
        content:
          "How enquiry details are shared over WhatsApp, and project disclosures for developments presented by Aarvana Estates LLP.",
      },
      { property: "og:title", content: "Privacy & Project Disclosures — Aarvana Estates" },
      { property: "og:description", content: "Privacy notice and project disclosures for the Aarvana Estates website." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <>
      <section className="bg-primary">
        <div className="container-site fade-up pb-14 pt-20 md:pb-20 md:pt-28">
          <Eyebrow light>Legal</Eyebrow>
          <h1 className="mt-6 text-5xl text-primary-foreground sm:text-6xl">Privacy & Project Disclosures</h1>
        </div>
      </section>
      <section className="section-y">
        <div className="container-site max-w-3xl space-y-14">
          <div>
            <h2 className="text-3xl sm:text-4xl">Privacy notice</h2>
            <div className="mt-6 space-y-4 text-foreground/85">
              <p>
                When you submit an enquiry or site visit request, this website opens WhatsApp with the details you
                entered (your name, mobile number, chosen project, preferred date and time, and any message). Nothing is
                sent until you press send in WhatsApp.
              </p>
              <p>
                Once sent, those details are shared with the {SITE.legalName} project team on WhatsApp
                ({SITE.whatsappDisplay}) and are handled under WhatsApp's own terms and privacy policy. They are used
                only to respond to your enquiry.
              </p>
              <p>This website does not store your enquiry details and does not take bookings or payments.</p>
              <p>
                To ask about your information or request that the team stops contacting you, message the same WhatsApp
                number.
              </p>
            </div>
          </div>
          <div id="disclosures" className="scroll-mt-28">
            <h2 className="text-3xl sm:text-4xl">Project disclosures</h2>
            <div className="mt-6 space-y-4 text-foreground/85">
              <p>{DISCLAIMER}</p>
              <p>
                Images on this website are artist impressions of a proposed development and do not depict completed
                properties. Views, landscaping and surroundings shown are indicative and not guaranteed.
              </p>
              <p>
                Distances shown for Dharkot Ridge are developer estimates and are not guaranteed journey times. Confirm
                the exact project location and route before travelling.
              </p>
              <p>
                A site visit request does not reserve an appointment; a visit is confirmed only when the team responds.
                Nothing on this website is a property offer, booking or legal record.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
