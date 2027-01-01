import { useRouterState } from "@tanstack/react-router";
import { useCms } from "@/hooks/use-cms";
import { useProjects } from "@/hooks/use-projects";
import { relatedLinks } from "@/lib/seo";

export function RelatedLinks() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return /^\/(blog|pages|projects)\/[^/]+\/?$/.test(path) ? (
    <Links path={path.replace(/\/$/, "")} />
  ) : null;
}
function Links({ path }: { path: string }) {
  const links = relatedLinks(useCms(), useProjects(), path);
  if (!links.length) return null;
  return (
    <nav
      aria-label="Related pages"
      className="container-site flex flex-wrap items-center gap-6 border-t border-border py-8"
    >
      <span className="eyebrow text-gold-ink">Explore further</span>
      {links.map((t) => (
        <a className="underline underline-offset-4" key={t.path} href={t.path}>
          {t.name} ↗
        </a>
      ))}
    </nav>
  );
}
