import type { SupabaseClient } from "@supabase/supabase-js";
import { createPublicClient } from "./supabase-public.server";
import { initialCms, mergeCms } from "./cms";
export async function readCms() {
  const db = createPublicClient();
  if (!db) return initialCms;
  const result = await (db as unknown as SupabaseClient).rpc("aarvana_read_cms");
  if (result.error) {
    console.warn("CMS read unavailable; original website retained.");
    return initialCms;
  }
  return mergeCms((result.data ?? []) as { key: string; data: unknown }[]);
}
