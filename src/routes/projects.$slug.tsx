import { cmsQuery } from "@/lib/cms.functions";
import { ProjectContent } from "@/components/site/CmsBlocks";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { EnquiryForm } from "@/components/site/EnquiryForm";
import { Reveal } from "@/components/site/Reveal";
import { Disclaimer, Eyebrow } from "@/components/site/Section";
import { btn } from "@/components/site/styles";
import { splitTitle } from "@/lib/projects";
import { projectsQuery } from "@/lib/projects.functions";
import { ARTIST_LABEL, DISCLAIMER, SITE } from "@/lib/site";

export const Route = createFileRoute("/projects/$slug")({
  loader: async ({ context, params }) => {
    const projects = await context.queryClient.ensureQueryData(projectsQuery);
    const project = projects.find((p) => p.slug === params.slug);
    if (!project) throw notFound();
    const cms = await context.queryClient.ensureQueryData(cmsQuery);
    return { project, extra: cms.projects[project.slug] };
  },
  head: ({ loaderData }) => {
    const project = loaderData?.project;
    if (!project) {
      return {
        meta: [{ title: "Project | Aarvana Estates" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = loaderData?.extra?.seoTitle || `${project.name} | Aarvana Estates`;
    const description = (
      loaderData?.extra?.seoDescription ||
      project.summary ||
      `Discover ${project.name} by ${SITE.legalName}. Contact the team for project updates.`
    ).slice(0, 160);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(project.imageUrl
          ? [
              { property: "og:image", content: project.imageUrl },
              { name: "twitter:image", content: project.imageUrl },
            ]
          : []),
      ],
    };
  },
  component: ProjectPage,
  errorComponent: ProjectError,
  notFoundComponent: ProjectMissing,
});

function ProjectError({ reset }: ErrorComponentProps) {
  return (
    <div className="container-site py-32 text-center">
      <h1 className="text-4xl">This page didn't load</h1>
      <button type="button" onClick={reset} className={`${btn.primary} mt-8`}>
        Try again
      </button>
    </div>
  );
}

function ProjectMissing() {
  return (
    <div className="container-site py-32 text-center">
      <p className="eyebrow text-gold-ink">Projects</p>
      <h1 className="mt-4 text-5xl">Project not found</h1>
      <p className="mt-4 text-muted-foreground">This project is not on the website right now.</p>
      <Link to="/" hash="projects" className={`${btn.primary} mt-8`}>
        See our projects
      </Link>
    </div>
  );
}

function ProjectPage() {
  const { slug } = Route.useParams();
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const project = projects.find((p) => p.slug === slug);
  if (!project) return <ProjectMissing />;

  const title = splitTitle(project.name);
  const initial = project.name.trim().charAt(0).toUpperCase();
  const paragraphs = project.description
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-primary">
        {project.imageUrl ? (
          <>
            <img
              src={project.imageUrl}
              alt={`${project.name}, ${project.location}`}
              fetchPriority="high"
              className="absolute inset-0 -z-20 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/55 to-forest-deep/20"
              aria-hidden="true"
            />
            <span className="absolute right-4 top-4 z-10 bg-forest-deep/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground backdrop-blur-sm">
              {ARTIST_LABEL}
            </span>
          </>
        ) : (
          <span
            className="pointer-events-none absolute -right-8 -top-24 -z-10 select-none font-serif text-[22rem] leading-none text-primary-foreground/5 md:text-[38rem]"
            aria-hidden="true"
          >
            {initial}
          </span>
        )}
        <div className="container-site fade-up flex min-h-[62svh] flex-col justify-end pb-14 pt-32 md:pb-20">
          <Eyebrow light>{project.location} • By Aarvana Estates LLP</Eyebrow>
          <h1 className="mt-6 text-6xl text-primary-foreground sm:text-7xl lg:text-8xl">
            {title.main}
            {title.accent ? <span className="block italic text-gold">{title.accent}</span> : null}
          </h1>
          {project.summary ? (
            <p className="mt-6 max-w-xl text-base text-primary-foreground/85 md:text-lg">
              {project.summary}
            </p>
          ) : null}
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <a href="#enquire" className={btn.gold}>
              Enquire for Project Details
            </a>
            {project.statusLabel ? (
              <span className="border border-primary-foreground/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-foreground/75">
                {project.statusLabel}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      {project.highlights.length > 0 ? (
        <section className="section-y bg-secondary">
          <div className="container-site">
            <Reveal>
              <Eyebrow>Highlights</Eyebrow>
              <h2 className="mt-7 text-4xl sm:text-5xl">What is proposed.</h2>
            </Reveal>
            <ul className="mt-12 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
              {project.highlights.map((h) => (
                <li key={h} className="flex gap-4 bg-secondary p-6 md:p-8">
                  <Check className="mt-1.5 size-4 shrink-0 text-gold-ink" aria-hidden="true" />
                  <span className="font-serif text-2xl text-primary">{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section id="enquire" className="section-y scroll-mt-20">
        <div className="container-site grid gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:gap-20">
          <Reveal>
            <Eyebrow>Project details</Eyebrow>
            <h2 className="mt-7 text-4xl sm:text-5xl">
              {paragraphs.length > 0 || project.highlights.length > 0
                ? `About ${title.main}.`
                : "More to share, soon."}
            </h2>
            {paragraphs.length > 0 ? (
              paragraphs.map((p, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? "mt-8 whitespace-pre-line text-lg text-foreground/85"
                      : "mt-5 whitespace-pre-line text-muted-foreground"
                  }
                >
                  {p}
                </p>
              ))
            ) : (
              <p className="mt-8 text-lg text-foreground/85">
                Project information for {project.name} is being prepared. Speak to the team for the
                latest details.
              </p>
            )}
            {project.details.length > 0 ? (
              <dl className="mt-10 border-t border-border">
                {project.details.map((d) => (
                  <div
                    key={d.label}
                    className="flex items-baseline justify-between gap-6 border-b border-border py-4"
                  >
                    <dt className="eyebrow text-muted-foreground">{d.label}</dt>
                    <dd className="text-right font-serif text-2xl text-primary">{d.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <Disclaimer className="mt-8">
              {project.imageUrl
                ? DISCLAIMER
                : `No project visuals are shown on this page yet. Images elsewhere on this website depict Dharkot Ridge and do not represent ${project.name}. ${DISCLAIMER}`}
            </Disclaimer>
          </Reveal>
          <Reveal delay={120}>
            <EnquiryForm key={project.slug} defaultProject={project.name} />
          </Reveal>
        </div>
      </section>
      <ProjectContent slug={slug} />
    </>
  );
}
