import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

// Keep the public shell mounted on page changes. External URLs, downloads,
// query strings and on-page anchors keep their native browser behaviour.
export function SiteNavLink({ href, ...props }: {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  "aria-current"?: "page" | undefined;
}) {
  if (/^\/(?:(?:about|contact|gallery|privacy|blog)|(?:projects|pages|blog)\/[\w-]+)?\/?$/.test(href)) {
    return <Link to={href} activeOptions={{exact:true}} {...props} />;
  }
  return <a href={href} {...props} />;
}
