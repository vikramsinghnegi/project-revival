import { safeImage, safeLink, type Page } from "@/lib/cms";
import { btn } from "./styles";

const legalSlugs = new Set([
  "privacy",
  "privacy-policy",
  "terms-and-conditions",
  "terms",
  "disclaimer",
  "cookie-policy",
  "project-disclosures",
  "grievance",
  "grievance-and-contact",
]);

export function isLegalPage(slug: string) {
  return legalSlugs.has(slug.toLowerCase().replace(/\/$/, ""));
}

// Keep all stored text intact; style standalone numbered headings from pasted legal copy.
export function legalParagraphs(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n[ \t]*\n+/)
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => ({
      value,
      heading: !value.includes("\n") && /^\d{1,3}\.\s+\S/.test(value) && value.length <= 120,
    }));
}

export function LegalDocument({ page }: { page: Page }) {
  return (
    <>
      <section className="bg-primary px-5 py-14 text-center text-primary-foreground sm:py-20">
        <div className="mx-auto w-full max-w-4xl">
          <h1 className="break-words text-4xl text-primary-foreground sm:text-5xl lg:text-6xl">
            {page.title}
          </h1>
          {page.description.trim() && (
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
              {page.description}
            </p>
          )}
        </div>
      </section>
      <section className="bg-background px-5 py-10 sm:px-8 sm:py-16">
        <article className="mx-auto w-full max-w-[860px] text-left">
          <div className="divide-y divide-border">
            {page.blocks
              .filter((block) => block.visible)
              .map((block, i) => {
                const heading = block.title.trim();
                const Heading = heading && heading !== page.title.trim() ? "h3" : "h2";
                return (
                  <section key={block.id || i} className="min-w-0 py-8 first:pt-0 last:pb-0">
                    {heading && heading !== page.title.trim() && (
                      <h2 className="mb-5 break-words font-serif text-3xl text-primary sm:text-4xl">
                        {heading}
                      </h2>
                    )}
                    <div className="space-y-5">
                      {legalParagraphs(block.text).map((para, index) =>
                        para.heading ? (
                          <Heading
                            key={index}
                            className="pt-4 font-serif text-2xl font-semibold text-primary first:pt-0 sm:text-[1.7rem]"
                          >
                            {para.value}
                          </Heading>
                        ) : (
                          <p
                            key={index}
                            className="whitespace-pre-wrap break-words text-base leading-[1.85] text-foreground/80 sm:text-[17px]"
                          >
                            {para.value}
                          </p>
                        ),
                      )}
                    </div>
                    {safeImage(block.image) && (
                      <figure className="mt-7">
                        <img
                          src={safeImage(block.image)}
                          alt={heading || page.title}
                          loading="lazy"
                          className="max-h-[460px] max-w-full rounded-sm object-contain"
                        />
                        <figcaption className="mt-2 text-xs text-muted-foreground">
                          Illustrative visual
                        </figcaption>
                      </figure>
                    )}
                    {safeLink(block.link) && block.button && (
                      <a href={safeLink(block.link)} className={btn.primary + " mt-6"}>
                        {block.button}
                      </a>
                    )}
                  </section>
                );
              })}
          </div>
        </article>
      </section>
    </>
  );
}
