import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { btn } from "./styles";

export function SiteNotFound({
  title = "Page not found",
  description = "The page you’re looking for may have moved or is no longer available.",
}: {
  title?: ReactNode;
  description?: string;
}) {
  return (
    <section className="aarvana-not-found">
      <div className="container-site aarvana-not-found-inner">
        <p className="aarvana-not-found-code" aria-label="Error 404">
          404
        </p>
        <div className="aarvana-not-found-copy">
          <h1>{title}</h1>
          <p className="mt-5 max-w-md text-primary-foreground/80">{description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className={btn.gold}>
              Return home <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/" hash="projects" className={btn.outlineLight}>
              Explore projects
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
