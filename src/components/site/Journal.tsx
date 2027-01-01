import { IMAGES } from "@/lib/images";
import { ArrowLeft, ArrowRight, Search, Clock, ExternalLink } from "lucide-react";
import type { Page } from "@/lib/cms";
import { safeImage } from "@/lib/cms";
import {
  journalBody,
  journalCover,
  journalDate,
  journalMinutes,
  journalSources,
  journalUrl,
  type JournalMetadata,
} from "@/lib/journal";
import { ProgressiveImage } from "./ProgressiveImage";

function ArticleCard({ p }: { p: Page }) {
  const image = journalCover(p);
  return (
    <article className="aa-journal-card">
      <a className="aa-journal-card-img" href={journalUrl(p.slug)} aria-label={p.title}>
        {image ? (
          <>
            <ProgressiveImage
              src={image}
              alt={p.journal?.imageAlt || p.title} width={1600} height={900} decoding="async"
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <span>Illustrative visual</span>
          </>
        ) : (
          <div className="aa-journal-image-placeholder">Aarvana Journal</div>
        )}
      </a>
      <div className="aa-journal-card-content">
        <p className="aa-journal-kicker">{p.journal?.category}</p>
        <h2>
          <a href={journalUrl(p.slug)}>{p.title}</a>
        </h2>
        <p>{p.description}</p>
        <div className="aa-journal-card-bottom">
          <span>
            <Clock size={13} /> {journalMinutes(p)} min read
          </span>
          <a href={journalUrl(p.slug)}>
            Read article <ArrowRight size={15} />
          </a>
        </div>
      </div>
    </article>
  );
}
const listLink = (category: string, q: string, page = 1) => {
  const s = new URLSearchParams();
  if (category) s.set("category", category);
  if (q) s.set("q", q);
  if (page > 1) s.set("page", String(page));
  return "/blog" + (s.size ? "?" + s.toString() : "");
};
export function JournalIndex({
  results,
  page,
  settings,
  allCategories,
  search,
}: {
  results: Page[];
  page: number;
  settings: JournalMetadata;
  allCategories: string[];
  search: { q: string; category: string; page: number };
}) {
  const count = Math.max(1, Math.ceil(results.length / 12));
  return (
    <div
      className="aa-journal-landscape"
      style={{ "--journal-valley": "url(" + IMAGES.valleyView.src + ")" } as React.CSSProperties}
    >
      <div className="aa-journal container-site">
        <section
          className="aa-journal-cover"
          style={{
            backgroundImage:
              "linear-gradient(95deg,rgba(6,37,28,.94),rgba(10,47,37,.78),rgba(6,37,28,.90)),url(" +
              IMAGES.villasSunrise.src +
              ")",
          }}
        >
          <p className="eyebrow">Aarvana Journal</p>
          <h1>{settings.heading}</h1>
          <p>{settings.introduction}</p>
        </section>
        <section aria-label="Journal articles">
          <div className="aa-journal-tools">
            <nav aria-label="Article categories" className="aa-journal-filters">
              {["", ...allCategories].map((category) => (
                <a
                  key={category}
                  href={listLink(category, search.q)}
                  aria-current={category === search.category ? "page" : undefined}
                >
                  {category || "All articles"}
                </a>
              ))}
            </nav>
            <form action="/blog" method="get" className="aa-journal-search">
              <Search size={17} />
              <input
                type="search"
                name="q"
                defaultValue={search.q}
                placeholder="Search articles"
                aria-label="Search articles"
              />
              {search.category && <input type="hidden" name="category" value={search.category} />}
              <button type="submit">Search</button>
            </form>
          </div>
          <p className="aa-journal-results" aria-live="polite">
            {results.length} {results.length === 1 ? "article" : "articles"}
          </p>
          {results.length ? (
            <div className="aa-journal-grid">
              {results.slice((page - 1) * 12, page * 12).map((p) => (
                <ArticleCard key={p.slug} p={p} />
              ))}
            </div>
          ) : (
            <div className="aa-journal-empty">
              <h2>
                {search.q || search.category
                  ? "No matching articles"
                  : "New perspectives coming soon"}
              </h2>
              <p>
                {search.q || search.category
                  ? "Try another topic or browse all articles."
                  : "Our journal will share thoughtful perspectives on villa living and the Himalayan foothills."}
              </p>
              {(search.q || search.category) && <a href="/blog">Browse all articles</a>}
            </div>
          )}
          {count > 1 && (
            <nav aria-label="Article pages" className="aa-journal-pagination">
              {page > 1 && (
                <a href={listLink(search.category, search.q, page - 1)}>
                  <ArrowLeft size={16} /> Previous
                </a>
              )}
              <span>
                Page {page} of {count}
              </span>
              {page < count && (
                <a href={listLink(search.category, search.q, page + 1)}>
                  Next <ArrowRight size={16} />
                </a>
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
export function JournalArticle({
  article: p,
  related,
  canonical,
}: {
  article: Page;
  related: Page[];
  canonical: string;
}) {
  const image = journalCover(p),
    sections = journalBody(p),
    sources = journalSources(p),
    date = journalDate(p.journal?.date);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.description,
    mainEntityOfPage: canonical,
    url: canonical,
    author: { "@type": "Organization", name: p.journal?.author || "Aarvana Estates" },
    publisher: { "@type": "Organization", name: "Aarvana Estates" },
    ...(image ? { image: new URL(image, canonical).href } : {}),
    ...(date ? { datePublished: p.journal?.date } : {}),
    articleSection: p.journal?.category,
  };
  return (
    <div
      className="aa-journal-landscape"
      style={{ "--journal-valley": "url(" + IMAGES.valleyView.src + ")" } as React.CSSProperties}
    >
      <div className="aa-journal container-site">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
        />
        <nav className="aa-journal-crumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span>/</span>
          <a href="/blog">Journal</a>
          <span>/</span>
          <span>{p.journal?.category}</span>
        </nav>
        <header className="aa-journal-article-header">
          <p className="aa-journal-kicker">{p.journal?.category}</p>
          <h1>{p.title}</h1>
          <p>{p.description}</p>
          <div className="aa-journal-byline">
            <span>{p.journal?.author || "Aarvana Estates"}</span>
            {date && <time dateTime={p.journal?.date}>{date}</time>}
            <span>
              <Clock size={15} /> {journalMinutes(p)} min read
            </span>
          </div>
        </header>
        {image && (
          <figure className="aa-journal-hero-image">
            <ProgressiveImage
              src={image}
              alt={p.journal?.imageAlt || p.title} width={1600} height={900} decoding="async"
              className="w-full object-cover"
              fetchPriority="high"
            />
            <figcaption>
              Illustrative visual • not a representation of confirmed project specifications
            </figcaption>
          </figure>
        )}
        <div className="aa-journal-reading">
          <article className="aa-journal-prose">
            {sections.map((b, i) => (
              <section id={"section-" + (i + 1)} key={b.id || i}>
                {b.title && <h2>{b.title}</h2>}
                {b.text
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((para, j) => (
                    <p key={j}>{para}</p>
                  ))}
                {safeImage(b.image) && (
                  <figure>
                    <ProgressiveImage
                      src={safeImage(b.image)}
                      alt={b.imageAlt?.trim() || b.title || p.title}
                      decoding="async" width={1200} height={800}
                      loading="lazy"
                      className="w-full rounded-xl"
                    />
                    <figcaption>Illustrative visual</figcaption>
                  </figure>
                )}
              </section>
            ))}
            {sources.length > 0 && (
              <section>
                <h2>Further reading &amp; official resources</h2>
                <ul>
                  {sources.map((s, i) => (
                    <li key={i}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.label} <ExternalLink size={13} />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <p className="aa-journal-note">
              Editorial information only. Confirm current conditions, property details, permissions,
              costs and access independently before making decisions.
            </p>
          </article>
          <aside className="aa-journal-aside">
            {sections.some((b) => b.title) && (
              <nav aria-label="In this article">
                <h2>In this article</h2>
                {sections.map(
                  (b, i) =>
                    b.title && (
                      <a key={i} href={"#section-" + (i + 1)}>
                        {b.title}
                      </a>
                    ),
                )}
              </nav>
            )}
            <div>
              <h2>Explore Aarvana Estates</h2>
              <p>Speak with our team to learn more about our projects.</p>
              <a className="aa-journal-cta" href="/contact">
                Enquire now <ArrowRight size={16} />
              </a>
            </div>
          </aside>
        </div>
        {related.length > 0 && (
          <section className="aa-journal-related">
            <h2>Continue exploring</h2>
            <div className="aa-journal-grid">
              {related.map((a) => (
                <ArticleCard key={a.slug} p={a} />
              ))}
            </div>
          </section>
        )}
        <a className="aa-journal-back" href="/blog">
          <ArrowLeft size={16} /> Back to Journal
        </a>
      </div>
    </div>
  );
}
