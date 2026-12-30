import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { cmsQuery } from "./lib/cms.functions";
import { projectsQuery } from "./lib/projects.functions";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Only transfer the two public queries, never the admin cache.
    dehydrate: () => ({
      cms: queryClient.getQueryData(cmsQuery.queryKey),
      projects: queryClient.getQueryData(projectsQuery.queryKey),
    }),
    hydrate: (state) => {
      if (state?.cms) queryClient.setQueryData(cmsQuery.queryKey, state.cms);
      if (state?.projects) queryClient.setQueryData(projectsQuery.queryKey, state.projects);
    },
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
