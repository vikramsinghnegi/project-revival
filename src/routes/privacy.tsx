import { CmsText } from "@/components/site/CmsText";
import { createFileRoute } from "@tanstack/react-router";

import { Eyebrow } from "@/components/site/Section";
import { useCms } from "@/hooks/use-cms";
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
      {
        property: "og:description",
        content: "Privacy notice and project disclosures for the Aarvana Estates website.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  const cms = useCms();
  return (
    <>
      <section className="bg-primary">
        <div className="container-site fade-up pb-14 pt-20 md:pb-20 md:pt-28">
          <Eyebrow light>
            <CmsText id="privacy.0" fallback={"Legal"} />
          </Eyebrow>
          <h1 className="mt-6 text-5xl text-primary-foreground sm:text-6xl">
            <CmsText id="privacy.1" fallback={"Privacy & Project Disclosures"} />
          </h1>
        </div>
      </section>
      <section className="section-y">
        <div className="container-site max-w-3xl space-y-14">
          <div>
            <h2 className="text-3xl sm:text-4xl">
              <CmsText id="privacy.2" fallback={"Privacy notice"} />
            </h2>
            <div className="mt-6 space-y-4 text-foreground/85">
              <p>
                <CmsText
                  id="privacy.3"
                  fallback={
                    "When you submit an enquiry or site visit request, the website attempts to store the details you entered (your name, phone number, optional email address, project, preferred date and time, message and source page) for the authorized project team. If you choose WhatsApp, the message is not sent there until you press send."
                  }
                />
              </p>
              <p>
                <CmsText id="privacy.4" fallback={"Once sent, those details are shared with the"} />{" "}
                {SITE.legalName} <CmsText id="privacy.5" fallback={"project team on WhatsApp ("} />
                {cms.contact.phone}
                <CmsText
                  id="privacy.6"
                  fallback={
                    ") and are handled under WhatsApp's own terms and privacy policy. They are used only to respond to your enquiry."
                  }
                />
              </p>
              <p>
                <CmsText
                  id="privacy.7"
                  fallback={
                    "The website stores successfully submitted enquiries for the authorized project team. It does not take bookings or payments."
                  }
                />
              </p>
              <p>
                <CmsText
                  id="privacy.8"
                  fallback={
                    "To ask about your information or request that the team stops contacting you, message the same WhatsApp number."
                  }
                />
              </p>
            </div>
          </div>
          <div id="disclosures" className="scroll-mt-28">
            <h2 className="text-3xl sm:text-4xl">
              <CmsText id="privacy.9" fallback={"Project disclosures"} />
            </h2>
            <div className="mt-6 space-y-4 text-foreground/85">
              <p>{DISCLAIMER}</p>
              <p>
                <CmsText
                  id="privacy.10"
                  fallback={
                    "Images on this website are artist impressions of a proposed development and do not depict completed properties. Views, landscaping and surroundings shown are indicative and not guaranteed."
                  }
                />
              </p>
              <p>
                <CmsText
                  id="privacy.11"
                  fallback={
                    "Distances shown for Dharkot Ridge are developer estimates and are not guaranteed journey times. Confirm the exact project location and route before travelling."
                  }
                />
              </p>
              <p>
                <CmsText
                  id="privacy.12"
                  fallback={
                    "A site visit request does not reserve an appointment; a visit is confirmed only when the team responds. Nothing on this website is a property offer, booking or legal record."
                  }
                />
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
