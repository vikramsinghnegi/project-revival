import { cmsQuery } from "@/lib/cms.functions";
import { ProjectDetailsWorkspace, ProjectContent } from "@/components/site/CmsBlocks";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { SiteNotFound } from "@/components/site/SiteNotFound";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { Reveal } from "@/components/site/Reveal";
import { Disclaimer, Eyebrow, PageHero } from "@/components/site/Section";
import { btn } from "@/components/site/styles";
import { splitTitle } from "@/lib/projects";
import { projectsQuery } from "@/lib/projects.functions";
import { DISCLAIMER, SITE } from "@/lib/site";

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
    <SiteNotFound
      title="Project not found"
      description="This project is not on the website right now."
    />
  );
}

function ProjectPage() {
  const { slug } = Route.useParams();
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const project = projects.find((p) => p.slug === slug);
  if (!project) return <ProjectMissing />;

  const title = splitTitle(project.name);
  const paragraphs = project.description
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <PageHero
        eyebrow={project.location + " • By Aarvana Estates LLP"}
        title={title.main}
        accent={title.accent || undefined}
        intro={project.summary}
        image={
          project.imageUrl
            ? {
                src: project.imageUrl,
                srcSm: project.imageUrl,
                alt: project.name + ", " + project.location,
              }
            : undefined
        }
      >
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a href="#enquire" className={btn.gold}>
            Enquire for Project Details
          </a>
          {project.statusLabel && (
            <span className="rounded-full border border-primary-foreground/30 px-4 py-2 text-xs text-primary-foreground/90">
              {project.statusLabel}
            </span>
          )}
        </div>
      </PageHero>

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

      <ProjectDetailsWorkspace slug={slug} />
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
                    className="grid gap-2 border-b border-border py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-5"
                  >
                    <dt className="eyebrow text-muted-foreground">{d.label}</dt>
                    <dd className="font-serif text-2xl text-primary sm:text-right">{d.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <Disclaimer className="mt-8">
              {project.imageUrl
                ? DISCLAIMER
                : `No main project image is shown on this page yet. Images of other projects do not represent ${project.name}. ${DISCLAIMER}`}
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
