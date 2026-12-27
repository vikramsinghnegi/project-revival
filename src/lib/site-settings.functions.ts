import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import { DEFAULT_SETTINGS, type SiteSettings } from "./hero";

/** Public read of the single site-settings row. Falls back to the photo if the read fails. */
export const getSiteSettings = createServerFn({ method: "GET" }).handler(async (): Promise<SiteSettings> => {
  const { readSiteSettings } = await import("./site-settings.server");
  return readSiteSettings();
});

export const siteSettingsQuery = queryOptions({
  queryKey: ["site-settings"],
  queryFn: () => getSiteSettings(),
  staleTime: 60_000,
});

export { DEFAULT_SETTINGS };
