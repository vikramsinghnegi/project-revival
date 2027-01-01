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
      if (url.pathname === "/privacy" || url.pathname === "/privacy/") {
        return Response.redirect(url.origin + "/pages/privacy" + url.search, 301);
      }
      if (url.pathname === "/sitemap.xml" || url.pathname === "/robots.txt") {
        const [{ readCms }, { catalogue, resolveSeo, originFor, sitemapImages }] =
          await Promise.all([import("./lib/cms.server"), import("./lib/seo")]);
        const cms = await readCms(true);
        if (url.pathname === "/robots.txt") {
          return new Response(
            "User-agent: *\nAllow: /\nSitemap: " + originFor(cms.seo) + "/sitemap.xml\n",
            {
              headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
            },
          );
        }
        const { readProjects } = await import("./lib/projects.server");
        const paths = catalogue(cms, await readProjects(true)).flatMap((e) => {
          const m = resolveSeo(cms.seo, e);
          return m.included ? [{ url: m.canonical, images: sitemapImages(cms, e) }] : [];
        });
        const escape = (v: string) =>
          v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        return new Response(
          '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' +
            paths
              .map(
                (p) =>
                  "<url><loc>" +
                  escape(p.url) +
                  "</loc>" +
                  p.images
                    .map(
                      (src) =>
                        "<image:image><image:loc>" + escape(src) + "</image:loc></image:image>",
                    )
                    .join("") +
                  "</url>",
              )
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
      if (
        response.status === 404 &&
        ["GET", "HEAD"].includes(request.method) &&
        /^\/(pages|blog|projects)\/[a-z0-9-]+$/.test(url.pathname)
      ) {
        const { readCms } = await import("./lib/cms.server");
        const { validPath } = await import("./lib/seo");
        const rules = (await readCms()).seo.redirects ?? [];
        const to = rules.find((r) => r.from === url.pathname)?.to;
        if (to && validPath(to) && !rules.some((r) => r.from === to)) {
          return Response.redirect(url.origin + to + url.search, 301);
        }
      }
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
