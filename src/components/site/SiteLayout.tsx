import { useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { PublicCmsExtras } from "./PublicCmsExtras";
import { PublicMotion } from "./PublicMotion";

type Match = { routeId: string };

// The location can change before the previous outlet unmounts. Keep the public
// components off until both the URL and the rendered matches are public.
export function usesOwnerLayout(pathname: string, matches: readonly Match[]) {
  return (
    /^\/+(?:admin|auth)(?:\/|$)/i.test(pathname) ||
    matches.some(({ routeId }) => /^\/(?:_authenticated|auth|admin)(?:\/|$)/i.test(routeId))
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const owner = useRouterState({ select: (s) => usesOwnerLayout(s.location.pathname, s.matches) });
  return (
    <>
      {!owner && <Header />}
      {!owner && <PublicMotion pathname={pathname} />}
      <main id="main" className={owner ? "aarvana-owner-page" : "aarvana-public-page min-h-screen"}>
        {children}
      </main>
      {!owner && (
        <>
          <Footer />
          <PublicCmsExtras />
        </>
      )}
    </>
  );
}
