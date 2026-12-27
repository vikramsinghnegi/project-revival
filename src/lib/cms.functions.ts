import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
export const getCms = createServerFn({ method: "GET" }).handler(async () => {
  const { readCms } = await import("./cms.server");
  return readCms();
});
export const cmsQuery = queryOptions({
  queryKey: ["aarvana-cms"],
  queryFn: () => getCms(),
  staleTime: 10000,
});
