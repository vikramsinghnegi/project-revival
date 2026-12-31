import { supabase } from "@/integrations/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Cms, Media } from "./cms";
import { initialCms, mergeCms } from "./cms";
export const db = supabase as unknown as SupabaseClient;
export function ensure(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
export async function readAdminCms() {
  const [live, draft] = await Promise.all([
    db.from("aarvana_cms_live").select("key,data"),
    db.from("aarvana_cms_drafts").select("key,data"),
  ]);
  ensure(live.error);
  ensure(draft.error);
  const current = { ...initialCms };
  for (const row of [...(live.data ?? []), ...(draft.data ?? [])])
    if (Object.hasOwn(initialCms, row.key)) {
      const key = row.key as keyof Cms;
      const fallback = current[key];
      if (Array.isArray(fallback)) {
        if (Array.isArray(row.data)) Object.assign(current, { [key]: row.data });
      } else if (row.data && typeof row.data === "object" && !Array.isArray(row.data)) {
        // A draft replaces the live record, but missing fields use built-in defaults.
        Object.assign(current, { [key]: { ...initialCms[key], ...row.data } });
      }
    }
  return {
    current: current as Cms,
    published: mergeCms(live.data ?? []),
    liveKeys: new Set((live.data ?? []).map((r) => r.key)),
    draftKeys: new Set((draft.data ?? []).map((r) => r.key)),
  };
}
export async function saveCms<K extends keyof Cms>(key: K, data: Cms[K], publish: boolean) {
  const r = await db.rpc("aarvana_save_cms", { p_key: key, p_data: data, p_publish: publish });
  ensure(r.error);
}
export async function uploadMedia(file: File, folder: string): Promise<Media> {
  const allowed = ["image/jpeg", "image/png", "image/webp", "video/mp4", "application/pdf"];
  if (!allowed.includes(file.type) || file.size > 50 * 1024 * 1024)
    throw new Error("Choose JPG, PNG, WebP, MP4 or PDF up to 50 MB.");
  const ext = (
    {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "video/mp4": "mp4",
      "application/pdf": "pdf",
    } as Record<string, string>
  )[file.type];
  const id = crypto.randomUUID();
  const path = id + "." + ext;
  const r = await db.storage
    .from("aarvana-media")
    .upload(path, file, { contentType: file.type, upsert: false });
  ensure(r.error);
  return {
    id,
    path,
    url: db.storage.from("aarvana-media").getPublicUrl(path).data.publicUrl,
    name: file.name,
    type: file.type,
    bytes: file.size,
    folder,
    created: new Date().toISOString(),
  };
}

// Serialize inventory writes within this browser session and read the latest cloud
// inventory first, so separate image pickers do not drop previously uploaded files.
let inventoryQueue: Promise<unknown> = Promise.resolve();
export function registerMedia(item: Media): Promise<void> {
  const operation = inventoryQueue.then(async () => {
    const latest = await readAdminCms();
    await saveCms("media", [...latest.current.media.filter((m) => m.id !== item.id), item], false);
  });
  inventoryQueue = operation.catch(() => undefined);
  return operation;
}
