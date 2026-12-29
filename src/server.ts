import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntry: ServerEntry | undefined;

// Cache the loaded module, not the pending import: on Workers a promise shared across
// requests never settles if the request that created it is cancelled.
async function getServerEntry(): Promise<ServerEntry> {
  if (serverEntry) return serverEntry;
  const m = await import("@tanstack/react-start/server-entry");
  serverEntry = (m.default ?? m) as ServerEntry;
  return serverEntry;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/sitemap.xml") {
        const [{ readCms }, { readProjects }] = await Promise.all([
          import("./lib/cms.server"),
          import("./lib/projects.server"),
        ]);
        const [cms, projects] = await Promise.all([readCms(), readProjects()]);
        const { isJournal, publishedJournal, journalUrl } = await import("./lib/journal");
        const journal = publishedJournal(cms.pages);
        const { getRegionalSettings, regionalPageSlug, visibleDevelopments } =
          await import("./lib/home-growth");
        // Match the public /pages/$slug route, independently of menu and homepage placement.
        const regional = getRegionalSettings(cms.homeBlocks);
        const paths = new Set([
          "/",
          "/about",
          "/gallery",
          "/contact",
          "/privacy",
          ...(journal.length ? ["/blog", ...journal.map((p) => journalUrl(p.slug))] : []),
          ...(cms.dharkot.visible ? ["/projects/dharkot-ridge"] : []),
          ...projects
            .filter((p) => p.slug !== "dharkot-ridge")
            .map((p) => "/projects/" + encodeURIComponent(p.slug)),
          ...(visibleDevelopments(regional).length
            ? ["/pages/" + regionalPageSlug(cms.pages)]
            : []),
          ...cms.pages
            .filter((p) => !isJournal(p) && p.published)
            .map((p) => "/pages/" + encodeURIComponent(p.slug)),
        ]);
        const escape = (v: string) =>
          v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        return new Response(
          '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
            (cms.seo.noindex ? [] : Array.from(paths))
              .map((p) => "<url><loc>" + escape(url.origin + p) + "</loc></url>")
              .join("") +
            "</urlset>",
          {
            headers: {
              "content-type": "application/xml; charset=utf-8",
              "cache-control": "no-store",
            },
          },
        );
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
