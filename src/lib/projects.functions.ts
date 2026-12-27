import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import type { UpcomingProject } from "./projects";

/** Public read of the upcoming projects the owner manages in the admin panel. */
export const getProjects = createServerFn({ method: "GET" }).handler(async (): Promise<UpcomingProject[]> => {
  const { readProjects } = await import("./projects.server");
  return readProjects();
});

export const projectsQuery = queryOptions({
  queryKey: ["projects"],
  queryFn: () => getProjects(),
  staleTime: 60_000,
});
