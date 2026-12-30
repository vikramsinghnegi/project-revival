import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
export const getCms = createServerFn({ method: "GET" }).handler(async () => {
  const { readCms } = await import("./cms.server");
  return readCms(true);
});
export const cmsQuery = queryOptions({
  queryKey: ["aarvana-cms"],
  queryFn: async ({ client, queryKey }) => {
    try {
      return await getCms();
    } catch {
      // One retry for transient read failures. Never replace a published snapshot with defaults.
      try {
        return await getCms();
      } catch (error) {
        if (client.getQueryData(queryKey) !== undefined) throw error;
        return (await import("./cms")).initialCms;
      }
    }
  },
  retry: false,
  staleTime: 10000,
});
