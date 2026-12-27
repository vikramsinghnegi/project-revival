import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { DEFAULT_SETTINGS, type SiteSettings } from "./hero";

export async function readSiteSettings(): Promise<SiteSettings> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return DEFAULT_SETTINGS;

  const supabasePublic = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    // Opaque sb_ keys aren't JWTs; send only apikey, not the default Authorization bearer.
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });

  const { data, error } = await supabasePublic
    .from("site_settings")
    .select("hero_mode, hero_video_url")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("[site-settings] read failed:", error.message);
    return DEFAULT_SETTINGS;
  }
  return {
    heroMode: data.hero_mode === "video" ? "video" : "photo",
    heroVideoUrl: data.hero_video_url,
  };
}
