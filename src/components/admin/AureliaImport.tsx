import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { readAdminCms, registerMedia, uploadMedia } from "@/lib/cms-admin";
import { assets, extract, folder, listing } from "@/lib/aurelia";
import type { ProjectForm } from "@/lib/projects";

export function AureliaImport({
  busy,
  setBusy,
  fill,
}: {
  busy: boolean;
  setBusy: (v: boolean) => void;
  fill: (update: (old: ProjectForm) => ProjectForm) => void;
}) {
  const client = useQueryClient();
  const [status, setStatus] = useState("");
  const [selected, select] = useState<File | null>(null);
  async function run(file: File) {
    setBusy(true);
    try {
      setStatus("Checking PDF…");
      const files = await extract(file);
      const media = [...(await readAdminCms()).current.media];
      for (const [i, part] of files.entries()) {
        setStatus("Preparing media " + (i + 1) + " of " + files.length);
        if (media.some((m) => m.folder === folder && m.name === part.name && m.bytes === part.size))
          continue;
        const item = await uploadMedia(part, folder);
        await registerMedia(item);
        media.unshift(item);
      }
      const a = assets(media);
      if (!a) throw Error("Incomplete media. Retry the import.");
      await client.invalidateQueries({ queryKey: ["admin-cms"] });
      fill((old) => listing(old, a));
      setStatus(
        "Review the fields and save the project. Then select Aurelia in Project details workspace and fill its tabs.",
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Upload failed. Retry with the same PDF.";
      toast.error(message);
      setStatus(message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="my-5 rounded-lg border border-border bg-secondary p-5 text-sm">
      <h4 className="mb-2 text-xl">Aurelia · Forest Gold brochure</h4>
      <p>
        Use the original eight-page PDF. This uploads nine images and the PDF to public media and
        replaces the listing fields with the brochure details for Bhogpur, Gadool, Itharna Road. The
        URL and visibility stay the same. Save project applies changes to the listing.
      </p>
      <input
        className="my-3 block max-w-full"
        aria-label="Aurelia brochure PDF"
        type="file"
        accept="application/pdf,.pdf"
        disabled={busy}
        onChange={(e) => select(e.target.files?.[0] ?? null)}
      />
      <button
        type="button"
        disabled={!selected || busy}
        className="aa-button aa-primary"
        onClick={() => selected && void run(selected)}
      >
        Import PDF &amp; fill project
      </button>
      <p role="status" className="mt-2">
        {status}
      </p>
    </div>
  );
}
