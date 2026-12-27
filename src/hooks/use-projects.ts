import { useSuspenseQuery } from "@tanstack/react-query";

import { projectsQuery } from "@/lib/projects.functions";

/** Upcoming projects; the root route loads them, so this never suspends on a page. */
export function useProjects() {
  return useSuspenseQuery(projectsQuery).data;
}
