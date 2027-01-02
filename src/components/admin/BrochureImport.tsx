import { useContext, useEffect, useRef, useState } from "react";
import { QueryClientContext } from "@tanstack/react-query";
import { readAdminCms, registerMedia, uploadMedia } from "@/lib/cms-admin";
import {
  scanBrochure,
  dharkotHash,
  aureliaHash,
  type Scan,
} from "@/lib/brochure-reader";
import {
  fillWorkspace,
  selected,
  suggestions,
  type Choice,
  type Picked,
  type Use,
} from "@/lib/brochure-fill";
import type { ProjectExtra } from "@/lib/cms";
import type { ProjectForm } from "@/lib/projects";

type Props = {
  slug: string;
  name: string;
  busy: boolean;
  setBusy: (b: boolean) => void;
} & (
  | {
      form: ProjectForm;
      fill: (f: Partial<ProjectForm>) => void;
      extra?: never;
    }
  | {
      extra: ProjectExtra;
      fill: (f: Partial<ProjectExtra>) => void;
      form?: never;
    }
);
function Thumb({ file }: { file: File }) {
  const [src, set] = useState("");
  useEffect(() => {
    const id = URL.createObjectURL(file);
    set(id);
    return () => URL.revokeObjectURL(id);
  }, [file]);
  return src ? (
    <img
      src={src}
      loading="lazy"
      className="h-36 w-full object-contain"
      alt="Brochure preview"
    />
  ) : null;
}
export function BrochureImport(props: Props) {
  const { slug, busy, setBusy, form, extra } = props;
  const [doc, setDoc] = useState<{ file: File; scan: Scan } | null>(null);
  const [fields, setFields] = useState<Picked[]>([]);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [approved, approve] = useState(false);
  const [pdf, attach] = useState(false);
  const [message, status] = useState("");
  const ref = useRef<AbortController | null>(null);
  const client = useContext(QueryClientContext);
  useEffect(() => () => ref.current?.abort(), []);
  const dh = slug === "dharkot-ridge";
  const uses: Use[] = form
    ? ["Skip", "Cover"]
    : [
        "Skip",
        "Gallery",
        "Floor plan",
        "Master plan",
        "Logo",
        ...(dh ? ["Cover" as const] : []),
      ];
  async function read(file: File) {
    setDoc(null);
    setBusy(true);
    status("Opening PDF…");
    const controller = new AbortController();
    ref.current = controller;
    try {
      const scan = await scanBrochure(file, status, controller.signal);
      if (
        (scan.hash === dharkotHash && !dh) ||
        (scan.hash === aureliaHash && slug && slug !== "aurelia-villa-thanno")
      )
        throw Error(
          "Please select the matching project in Project details workspace.",
        );
      const rows = suggestions(scan, props.name, slug, form, extra);
      setFields(rows);
      const known = scan.hash === dharkotHash;
      const plans: Record<number, string> = {
        11: "Villa plot plan",
        12: "Ground floor plan",
        13: "First floor plan",
      };
      const titles: Record<number, string> = {
        3: "Land-only concept",
        4: "Proposed plot layout",
        5: "Villa concept",
        6: "Villa estate plan",
        7: "Central stairs",
        8: "Terrace walks",
        9: "Perimeter path",
        10: "Garden loop",
        14: "Living and dining",
        15: "Bedrooms",
        16: "Entry hall",
        17: "Living room",
        18: "Kitchen and dining",
        19: "Primary suite",
        20: "Guest and twin rooms",
        21: "Bathroom",
        24: "Hillside views",
      };
      setChoices(
        scan.images.map(({ page, full }, i) => {
          let use: Use = "Skip";
          if (!form && known) {
            if (full && plans[page]) use = "Floor plan";
            else if (
              page === 6 &&
              !full &&
              !extra?.workspace?.values["masterImage"] &&
              !scan.images.slice(0, i).some((im) => im.page === 6)
            )
              use = "Master plan";
            else if (!full && page >= 7 && page <= 21 && !plans[page])
              use = "Gallery";
          }
          const heading = scan.pages[page - 1]
            ?.split("\n")
            .map((t) => t.trim())
            .find((t) =>
              /^(?:(?:ground|first|second|typical|upper|lower) )?(?:floor plan|master plan|site plan)$/i.test(
                t,
              ),
            );
          if (!form && !known && full && heading && /floor plan/i.test(heading))
            use = "Floor plan";
          const title = known
            ? plans[page] || titles[page]
            : full
              ? heading
              : "";
          return {
            page,
            use,
            url: "",
            title:
              title ||
              (props.name || "Project") +
                " · Page " +
                page +
                " · " +
                (full ? "Full page" : "Image " + (i + 1)),
          };
        }),
      );
      approve(false);
      attach(false);
      setDoc({ file, scan });
      status("Review before uploading. Nothing has been saved.");
    } catch (e) {
      status(
        controller.signal.aborted
          ? "Cancelled"
          : e instanceof Error
            ? e.message
            : "Could not read this PDF.",
      );
    } finally {
      ref.current = null;
      setBusy(false);
    }
  }
  const needsApproval = pdf || choices.some((c) => c.use !== "Skip");
  async function apply() {
    if (!doc || (needsApproval && !approved)) return;
    const { scan, file } = doc;
    const folder = "Project PDF " + scan.hash;
    const picked = choices.filter((c) => c.use !== "Skip");
    for (const role of ["Cover", "Logo", "Master plan"])
      if (picked.filter((x) => x.use === role).length > 1) {
        status("Choose only one " + role + " image.");
        return;
      }
    if (picked.some((x) => !x.title.trim())) {
      status("Give each selected image a title.");
      return;
    }
    if (
      fields.some(
        (f) =>
          f.checked &&
          f.key === "faqs" &&
          f.value.split("\n").some((l) => l.trim() && !/^.+\|.+$/.test(l)),
      )
    ) {
      status("Enter one Question | Answer per line.");
      return;
    }
    if (!Object.keys(selected(fields)).length && !pdf && !picked.length) {
      status("Choose at least one field or file.");
      return;
    }
    setBusy(true);
    try {
      const media =
        pdf || picked.length ? [...(await readAdminCms()).current.media] : [];
      async function store(file: File) {
        const saved = media.find(
          (m) =>
            m.folder === folder &&
            m.name === file.name &&
            m.bytes === file.size,
        );
        if (saved) return saved.url;
        const m = await uploadMedia(file, folder);
        await registerMedia(m);
        media.push(m);
        return m.url;
      }
      const assets: Choice[] = [];
      for (const [i, c] of choices.entries()) {
        if (c.use === "Skip") continue;
        status(
          "Uploading selected image " +
            (assets.length + 1) +
            " of " +
            picked.length +
            "…",
        );
        assets.push({ ...c, url: await store(scan.images[i]!.file) });
      }
      if (pdf) status("Uploading brochure…");
      const url = pdf
        ? await store(
            new File([file], "brochure.pdf", { type: "application/pdf" }),
          )
        : "";
      if (pdf || picked.length)
        await client?.invalidateQueries({ queryKey: ["admin-cms"] });
      if (form)
        props.fill({
          ...selected(fields),
          ...(assets[0] ? { imageUrl: assets[0].url } : {}),
        });
      else props.fill(fillWorkspace(extra, fields, assets, url));
      setDoc(null);
      setChoices([]);
      status(
        form
          ? "Listing filled. Check it before saving. Use the same PDF in Project details workspace for tabs."
          : "Details filled. Review the tabs and their visibility, then save a draft or publish.",
      );
    } catch (e) {
      status(
        (e instanceof Error ? e.message : "Upload failed.") +
          " Review public media before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <details open className="aa-card my-4 min-w-0 rounded-lg border p-4">
      <summary className="cursor-pointer font-semibold">
        Import PDF &amp; Fill Project
      </summary>
      <p className="my-2 text-sm">
        {form
          ? "Fill the listing and select a cover. After saving, import the same PDF in Project details workspace for tabs."
          : "Fill project tabs and SEO. Existing rows and hidden tab settings stay in place."}{" "}
        Up to 50 MB, 100 pages. Text suggestions require selectable text.
      </p>
      <input
        type="file"
        aria-label="Choose project brochure"
        accept=".pdf,application/pdf"
        disabled={busy}
        className="max-w-full"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void read(f);
        }}
      />
      <p role="status" className="my-2 text-sm">
        {message}
      </p>
      {doc && (
        <>
          <p>
            {doc.file.name} · {doc.scan.pages.length} pages · {choices.length}{" "}
            visuals
          </p>
          {doc.scan.warnings.map((w) => (
            <p key={w}>{w}</p>
          ))}
          <details className="my-3">
            <summary>Read extracted text by page</summary>
            <div className="max-h-72 overflow-auto whitespace-pre-wrap break-words">
              {doc.scan.pages.map((p, i) => (
                <div key={i}>
                  <strong>Page {i + 1}</strong>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </details>
          <p>
            Tick to include or replace a field. Verify project, location and
            figures. Amenities and FAQs append new rows.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {fields.map((f, i) => {
              const change = (p: Partial<Picked>) =>
                setFields((old) =>
                  old.map((x, j) => (i === j ? { ...x, ...p } : x)),
                );
              return (
                <div key={f.key} className="min-w-0">
                  <label>
                    <input
                      type="checkbox"
                      disabled={busy}
                      checked={f.checked}
                      onChange={(e) => change({ checked: e.target.checked })}
                    />{" "}
                    {f.label}
                  </label>
                  {f.old && (
                    <details>
                      <summary>Current value</summary>
                      <p>{f.old}</p>
                    </details>
                  )}
                  <textarea
                    disabled={busy}
                    className="w-full rounded border p-2"
                    rows={3}
                    aria-label={"Suggested " + f.label}
                    value={f.value}
                    onChange={(e) =>
                      change({ value: e.target.value, checked: true })
                    }
                  />
                </div>
              );
            })}
          </div>
          {!form && (
            <label className="my-3 block">
              <input
                type="checkbox"
                disabled={busy}
                checked={pdf}
                onChange={(e) => {
                  approve(false);
                  attach(e.target.checked);
                }}
              />{" "}
              {extra.brochure
                ? "Replace current brochure"
                : "Attach PDF to Brochure tab"}
            </label>
          )}
          <p>
            Choose a role for each image. A cover, master plan or logo selection
            replaces that image. Review image titles for accessibility.
          </p>
          <button
            type="button"
            className="aa-button my-2"
            disabled={busy}
            onClick={() => {
              approve(false);
              setChoices((old) => old.map((c) => ({ ...c, use: "Skip" })));
            }}
          >
            Skip all images
          </button>
          <div className="grid max-h-96 gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {choices.map((c, i) => {
              const edit = (p: Partial<Choice>) =>
                setChoices((old) =>
                  old.map((x, j) => (i === j ? { ...x, ...p } : x)),
                );
              return (
                <div key={i} className="min-w-0 rounded border p-2">
                  <Thumb file={doc.scan.images[i]!.file} />
                  <label>
                    Page {c.page} ·{" "}
                    {doc.scan.images[i]!.full ? "Full page" : "Image"}{" "}
                    <select
                      disabled={busy}
                      className="w-full border p-2"
                      value={c.use}
                      onChange={(e) => {
                        approve(false);
                        edit({ use: e.target.value as Use });
                      }}
                    >
                      {uses.map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </select>
                  </label>
                  {c.use !== "Skip" && (
                    <input
                      disabled={busy}
                      className="w-full border p-2"
                      aria-label={"Image title " + (i + 1)}
                      value={c.title}
                      onChange={(e) => edit({ title: e.target.value })}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <p className="my-3 text-sm">
            Applying uploads {choices.filter((c) => c.use !== "Skip").length}{" "}
            images
            {pdf ? " and the PDF" : ""} to public media immediately. Only upload
            materials approved for public access. The project still needs to be
            saved.
          </p>
          {needsApproval && (
            <label className="my-3 block">
              <input
                type="checkbox"
                checked={approved}
                disabled={busy}
                onChange={(e) => approve(e.target.checked)}
              />{" "}
              I approve public access to the selected files.
            </label>
          )}
          <button
            disabled={busy || (needsApproval && !approved)}
            type="button"
            className="aa-button aa-primary"
            onClick={() => void apply()}
          >
            Apply selected details
          </button>
          <button
            disabled={busy}
            type="button"
            className="aa-button"
            onClick={() => {
              setDoc(null);
              status("");
              setChoices([]);
            }}
          >
            Discard preview
          </button>
        </>
      )}
    </details>
  );
}
