import { BrochureImport } from "./BrochureImport";
import { CONNECTIVITY_MAP, IMAGES } from "@/lib/images";
import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Copy, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { Cms, Media, ProjectExtra } from "@/lib/cms";
import { registerMedia, uploadMedia } from "@/lib/cms-admin";
import {
  amenityIcons,
  availabilityStatuses,
  newWorkspaceRow,
  rowFields,
  specGroups,
  tabLabel,
  workspaceMove,
  workspaceOf,
  type ProjectTab,
  type RowKind,
  type WorkspaceRow,
} from "@/lib/project-workspace";
import { MediaImageField, usePendingMediaUpload } from "./MediaImageField";

function TextField({
  label,
  value,
  change,
  type = "text",
}: {
  label: string;
  value: string;
  change: (value: string) => void;
  type?: string | undefined;
}) {
  return (
    <label className="aa-field">
      <span>{label}</span>
      {type === "textarea" ? (
        <textarea rows={3} value={value} onChange={(e) => change(e.target.value)} />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => change(e.target.value)}
          {...(type === "number" ? { min: 0, max: 100, step: "any" } : {})}
        />
      )}
    </label>
  );
}
function Control({
  children,
  click,
  disabled,
  label,
  primary = false,
}: {
  children: ReactNode;
  click: () => void;
  disabled?: boolean;
  label?: string;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      className={"aa-button" + (primary ? " aa-primary" : "")}
      onClick={click}
      disabled={disabled}
      aria-label={label}
    >
      {children}
    </button>
  );
}
function FileField({
  label,
  value,
  change,
  media,
  kind,
  folder,
  busyChange,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
  media: Media[];
  kind: "video/mp4" | "application/pdf";
  folder: string;
  busyChange: (busy: boolean) => void;
}) {
  const [local, setLocal] = useState<Media[]>([]);
  const [busy, setBusy] = useState(false);
  async function upload(file?: File) {
    if (!file || busy) return;
    if (file.type !== kind || file.size > 50 * 1024 * 1024) {
      toast.error("Choose a matching file up to 50 MB.");
      return;
    }
    setBusy(true);
    busyChange(true);
    try {
      const item = await uploadMedia(file, folder);
      await registerMedia(item);
      setLocal((old) => [...old, item]);
      change(item.url);
      toast.success("File uploaded. Publish changes to display it.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      busyChange(false);
    }
  }
  return (
    <div className="aa-card">
      <TextField label={label + " URL"} value={value} change={change} />
      <label className="aa-field">
        <span>
          <Upload size={14} className="inline" /> {busy ? "Uploading…" : "Upload " + label}
        </span>
        <input
          type="file"
          accept={kind}
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            void upload(f);
          }}
        />
      </label>
      <label className="aa-field">
        <span>Choose {label} from Media Library</span>
        <select
          value=""
          disabled={busy}
          onChange={(e) => {
            if (e.target.value) change(e.target.value);
          }}
        >
          <option value="">Choose from media library</option>
          {[
            ...new Map(
              [...media, ...local].filter((m) => m.type === kind).map((m) => [m.id, m]),
            ).values(),
          ].map((m) => (
            <option key={m.id} value={m.url}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
const kindsForTab: Partial<Record<ProjectTab, RowKind>> = {
  specifications: "customSpecs",
  floorPlans: "floorPlans",
  amenities: "amenities",
  masterPlan: "masterPlan",
  availability: "availability",
  gallery: "gallery",
  location: "location",
  progress: "progress",
  faqs: "faqs",
};
const rowNames: Record<RowKind, string> = {
  customSpecs: "custom specification",
  floorPlans: "floor plan",
  amenities: "amenity",
  masterPlan: "villa marker",
  availability: "villa",
  gallery: "gallery image",
  location: "landmark",
  progress: "update",
  faqs: "FAQ",
};

function RowEditor({
  kind,
  rows,
  change,
  media,
  folder,
  busy,
}: {
  kind: RowKind;
  rows: WorkspaceRow[];
  change: (rows: WorkspaceRow[]) => void;
  media: Media[];
  folder: string;
  busy: boolean;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const current = rows.find((r) => r.id === editing);
  const name = rowNames[kind];
  function add() {
    const row = newWorkspaceRow();
    if (kind === "availability") row.fields["status"] = "Details to be confirmed";
    change([...rows, row]);
    setEditing(row.id);
  }
  function patchField(id: string, field: string, value: string) {
    change(rows.map((r) => (r.id === id ? { ...r, fields: { ...r.fields, [field]: value } } : r)));
  }
  return (
    <div className="aa-villa-rows">
      <div className="aa-villa-toolbar">
        <strong>
          {kind === "customSpecs" ? "Custom specifications" : tabLabel(kind as ProjectTab)} (
          {rows.length})
        </strong>
        <Control click={add} primary disabled={busy || rows.length >= 60}>
          <Plus size={15} /> Add {name}
        </Control>
      </div>
      {rows.length === 0 && (
        <p className="aa-muted">No {name} records yet. Add only confirmed information.</p>
      )}
      {rows.map((r, index) => (
        <div
          key={r.id}
          className={"aa-villa-row" + (editing === r.id ? " aa-growth-selected" : "")}
        >
          <div>
            <strong>{r.fields["title"] || "Untitled " + name}</strong>
            <p className="aa-muted">
              {r.visible ? "Visible when published and complete" : "Hidden"}
            </p>
          </div>
          <div className="aa-controls">
            <Control
              click={() => setEditing(r.id)}
              disabled={busy}
              label={"Edit " + (r.fields["title"] || name)}
            >
              Edit
            </Control>
            <Control
              click={() => change(workspaceMove(rows, index, -1))}
              disabled={busy || index === 0}
              label={"Move up " + (r.fields["title"] || name)}
            >
              <ArrowUp size={15} />
            </Control>
            <Control
              click={() => change(workspaceMove(rows, index, 1))}
              disabled={busy || index === rows.length - 1}
              label={"Move down " + (r.fields["title"] || name)}
            >
              <ArrowDown size={15} />
            </Control>
            <Control
              disabled={busy || rows.length >= 60}
              click={() => {
                const copy = {
                  ...r,
                  id: crypto.randomUUID(),
                  visible: false,
                  fields: { ...r.fields },
                };
                change([...rows, copy]);
                setEditing(copy.id);
              }}
              label={"Duplicate " + (r.fields["title"] || name)}
            >
              <Copy size={15} />
            </Control>
            <Control
              disabled={busy}
              click={() => {
                if (confirm("Remove this " + name + "? The change takes effect when published.")) {
                  change(rows.filter((x) => x.id !== r.id));
                  if (editing === r.id) setEditing(null);
                }
              }}
              label={"Delete " + (r.fields["title"] || name)}
            >
              <Trash2 size={15} />
            </Control>
          </div>
        </div>
      ))}
      {current && (
        <fieldset key={current.id} className="aa-card aa-villa-entry">
          <legend>{current.fields["title"] || "New " + name}</legend>
          <label className="aa-toggle">
            <input
              type="checkbox"
              checked={current.visible}
              disabled={busy}
              onChange={(e) =>
                change(
                  rows.map((r) => (r.id === current.id ? { ...r, visible: e.target.checked } : r)),
                )
              }
            />
            Visible on website
          </label>
          <div className="aa-grid">
            {rowFields[kind].map((f) => (
              <div
                key={f.key}
                className={f.type === "image" || f.type === "textarea" ? "aa-wide" : undefined}
              >
                {f.type === "image" ? (
                  <MediaImageField
                    label={f.label}
                    value={current.fields[f.key] ?? ""}
                    onChange={(x) => patchField(current.id, f.key, x)}
                    media={media}
                    folder={folder}
                  />
                ) : f.type === "icon" || f.type === "status" ? (
                  <label className="aa-field">
                    <span>{f.label}</span>
                    <select
                      value={current.fields[f.key] ?? ""}
                      onChange={(e) => patchField(current.id, f.key, e.target.value)}
                    >
                      <option value="">Choose {f.label.toLowerCase()}</option>
                      {(f.type === "icon" ? amenityIcons : availabilityStatuses).map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <TextField
                    label={f.label}
                    value={current.fields[f.key] ?? ""}
                    change={(x) => patchField(current.id, f.key, x)}
                    type={f.type}
                  />
                )}
              </div>
            ))}
          </div>
          {kind === "masterPlan" && (
            <p className="aa-muted">
              Optional positions run from 0–100% across the uploaded image, measured from the
              top-left. Leave blank to display only the villa identification.
            </p>
          )}
          <Control click={() => setEditing(null)} disabled={busy}>
            Done editing
          </Control>
        </fieldset>
      )}
    </div>
  );
}

export function ProjectWorkspaceEditor({
  projectName,
  source,
  slug,
  extra,
  patch,
  busy,
  onFileBusy,
}: {
  source: Cms;
  projectName?: string;
  slug: string;
  extra: ProjectExtra;
  patch: (change: Partial<ProjectExtra>) => void;
  busy: boolean;
  onFileBusy: (v: boolean) => void;
}) {
  const w = workspaceOf(extra.workspace);
  const [tab, setTab] = useState<ProjectTab>("overview");
  const uploading = usePendingMediaUpload();
  const locked = busy || uploading;
  const folder = "Project " + slug;
  const update = (change: Partial<typeof w>) => patch({ workspace: { ...w, ...change } });
  const setValue = (key: string, value: string) =>
    update({ values: { ...w.values, [key]: value } });
  const field = (key: string, label: string, type?: string) => (
    <TextField
      key={key}
      label={label}
      value={w.values[key] ?? ""}
      change={(x) => setValue(key, x)}
      type={type}
    />
  );
  const kind = kindsForTab[tab];
  return (
    <fieldset className="aa-villa-workspace" disabled={locked}>
      <BrochureImport key={slug} slug={slug} name={projectName || slug.replaceAll("-", " ")}
        busy={locked} setBusy={onFileBusy} extra={extra} fill={patch} />
      <details className="aa-compact-settings">
        <summary>Website tab visibility &amp; ordering</summary>
        <div className="aa-villa-order">
          {w.order.map((key, i) => (
            <div className="aa-villa-row" key={key}>
              <label className="aa-toggle">
                <input
                  type="checkbox"
                  disabled={locked}
                  checked={!w.hidden.includes(key)}
                  onChange={(e) =>
                    update({
                      hidden: e.target.checked
                        ? w.hidden.filter((t) => t !== key)
                        : [...w.hidden, key],
                    })
                  }
                />
                {tabLabel(key)}
              </label>
              <div className="aa-controls">
                <Control
                  disabled={locked || i === 0}
                  click={() => update({ order: workspaceMove(w.order, i, -1) })}
                  label={"Move " + tabLabel(key) + " up"}
                >
                  <ArrowUp size={15} />
                </Control>
                <Control
                  disabled={locked || i === w.order.length - 1}
                  click={() => update({ order: workspaceMove(w.order, i, 1) })}
                  label={"Move " + tabLabel(key) + " down"}
                >
                  <ArrowDown size={15} />
                </Control>
              </div>
            </div>
          ))}
        </div>
      </details>
      <div
        className="aa-builder-tabs aa-villa-tabs"
        role="group"
        aria-label="Project content sections"
      >
        {w.order.map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={tab === key}
            disabled={locked}
            onClick={() => setTab(key)}
          >
            {tabLabel(key)}
            {w.hidden.includes(key) ? " (hidden)" : ""}
          </button>
        ))}
      </div>
      <div className="aa-card aa-villa-panel">
        <div className="aa-villa-toolbar">
          <h3 className="aa-editor-heading">{tabLabel(tab)}</h3>
          <label className="aa-toggle">
            <input
              type="checkbox"
              disabled={locked}
              checked={!w.hidden.includes(tab)}
              onChange={(e) =>
                update({
                  hidden: e.target.checked ? w.hidden.filter((t) => t !== tab) : [...w.hidden, tab],
                })
              }
            />
            Show tab
          </label>
        </div>
        {tab === "overview" && (
          <>
            <p className="aa-muted">
              Project name, location, status, summary, description, cover and highlights for regular
              projects remain in the original project editor above. Extra information is displayed
              in the project details tabs.
            </p>
            <div className="aa-grid">
              {field("propertyType", "Property type")}
              {field("totalVillas", "Total number of villas")}
              <div className="aa-wide">
                {field("overviewText", "Additional overview", "textarea")}
              </div>
              <div className="aa-wide">
                <MediaImageField
                  label="Project logo"
                  value={extra.logo ?? ""}
                  onChange={(logo) => patch({ logo, workspace: w })}
                  media={source.media}
                  folder={folder}
                />
              </div>
              {slug === "dharkot-ridge" && (
                <>
                  {field("heroTitle", "Dharkot hero title (optional)")}
                  {field("heroLocation", "Dharkot location (optional)")}
                  {field("heroStatus", "Dharkot status (optional)")}
                  <div className="aa-wide">
                    {field("heroSummary", "Dharkot hero summary (optional)", "textarea")}
                  </div>
                  {([
                    { title: "Hero background", items: [
                      ["cover", "Desktop cover", IMAGES.villaPool.src],
                      ["mobileCover", "Mobile cover", w.values["cover"] || IMAGES.villaPool.src],
                    ] },
                    { title: "Accessibility & connectivity", items: [
                      ["mapImage", "Connectivity map", CONNECTIVITY_MAP.src],
                      ["entranceImage", "Entrance road photo", IMAGES.entranceRoad.src],
                    ] },
                    { title: "Conceptual master plan", items: [
                      ["photo-masterplanAerial", "01 · Top — Conceptual aerial view", IMAGES.masterplanAerial.src],
                      ["photo-masterplanReverse", "02 · Bottom left — Reverse view", IMAGES.masterplanReverse.src],
                      ["photo-villasSunrise", "03 · Bottom right — Villas at sunrise", IMAGES.villasSunrise.src],
                    ] },
                    { title: "Interiors", items: [
                      ["photo-masterSuite", "Master suite", IMAGES.masterSuite.src],
                      ["photo-livingDoors", "Living room", IMAGES.livingDoors.src],
                      ["photo-balconyDawn", "Balcony at dawn", IMAGES.balconyDawn.src],
                    ] },
                    { title: "Outdoor living", items: [
                      ["photo-poolsideMist", "Poolside", IMAGES.poolsideMist.src],
                      ["photo-hammock", "Hammock", IMAGES.hammock.src],
                      ["photo-picnic", "Picnic", IMAGES.picnic.src],
                      ["photo-fireside", "Fireside", IMAGES.fireside.src],
                      ["photo-gardenPathVillas", "Garden path", IMAGES.gardenPathVillas.src],
                    ] },
                  ] as const).map(({title, items}, group) => (
                    <div key={title} className="aa-wide aa-card">
                      <h3>{title}</h3>
                      <p className="aa-muted">{group ? "These images only appear on the Dharkot Ridge page." : "The desktop cover is used on mobile until you choose another image."}</p>
                      <div className="aa-grid">
                        {items.map(([key, label, fallback]) => (
                          <div key={key}>
                            <MediaImageField label={label} value={w.values[key] ?? ""}
                              onChange={(x) => setValue(key, x)} media={source.media} folder={folder} />
                            {w.values[key] ? (
                              <button type="button" className="aa-button" onClick={() => setValue(key, "")}>Restore default</button>
                            ) : (
                              <img src={source.photos[fallback] || fallback} alt={label + " fallback"} loading="lazy"
                                style={{width:"100%", height:120, objectFit:"contain"}} />
                            )}
                            {group > 1 && field(key + "Alt", label + " alt text")}
                            {group === 1 && (
                              <>
                                {field(key + "Alt", label + " alt text")}
                                <label className="aa-toggle">
                                  <input type="checkbox" checked={w.values[key + "Hidden"] !== "yes"}
                                    onChange={(e) => setValue(key + "Hidden", e.target.checked ? "" : "yes")} />
                                  Show {label.toLowerCase()}
                                </label>
                              </>
                            )}
                          </div>
                        ))}
                        {group === 0 && (
                          <>
                            <label className="aa-field">Image position
                              <select value={w.values["coverPosition"] || "center"} onChange={(e) => setValue("coverPosition", e.target.value)}>
                                {["center","left","right","top","bottom"].map(p => <option key={p} value={p}>{p}</option>)}
                              </select>
                            </label>
                            <label className="aa-field">Extra darkness ({w.values["coverShade"] || 0}%)
                              <input type="range" min="0" max="75" step="5" value={w.values["coverShade"] || "0"}
                                onChange={(e) => setValue("coverShade", e.target.value)} />
                            </label>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </>
        )}
        {tab === "specifications" && (
          <div className="aa-villa-specs">
            {specGroups.map(([group, fields]) => (
              <details key={group} className="aa-compact-settings">
                <summary>
                  {group}{" "}
                  <span className="aa-muted">
                    {fields.filter(([k]) => w.specs[k]?.trim()).length}/{fields.length} filled
                  </span>
                </summary>
                <div className="aa-grid">
                  {fields.map(([key, label]) => (
                    <TextField
                      key={key}
                      label={label}
                      value={w.specs[key] ?? ""}
                      change={(x) => update({ specs: { ...w.specs, [key]: x } })}
                    />
                  ))}
                </div>
              </details>
            ))}
          </div>
        )}
        {tab === "masterPlan" && (
          <>
            <MediaImageField
              label="Master plan image"
              value={w.values["masterImage"] ?? ""}
              onChange={(x) => setValue("masterImage", x)}
              media={source.media}
              folder={folder}
            />
            {field("masterDescription", "Master plan description", "textarea")}
          </>
        )}
        {tab === "virtualTour" && (
          <>
            <FileField
              label="Project video"
              value={extra.video ?? ""}
              change={(video) => patch({ video, workspace: w })}
              media={source.media}
              kind="video/mp4"
              folder={folder}
              busyChange={onFileBusy}
            />
            {field("tourUrl", "360° virtual tour HTTPS link")}
            {field("tourDescription", "Tour description", "textarea")}
            <p className="aa-muted">
              MP4 video plays in the page. A hosted virtual tour opens in a new tab; no arbitrary
              embed code.
            </p>
          </>
        )}
        {tab === "location" && (
          <>
            <TextField
              label="Google Maps / directions link"
              value={extra.map ?? ""}
              change={(map) => patch({ map, workspace: w })}
            />
            {field("locationDescription", "Location introduction", "textarea")}
          </>
        )}
        {tab === "brochure" && (
          <>
            <FileField
              label="Brochure PDF"
              value={extra.brochure ?? ""}
              change={(brochure) => patch({ brochure, workspace: w })}
              media={source.media}
              kind="application/pdf"
              folder={folder}
              busyChange={onFileBusy}
            />
            {field("brochureDescription", "Brochure description", "textarea")}
          </>
        )}
        {kind && (
          <RowEditor
            key={slug + ":" + kind}
            kind={kind}
            rows={w.rows[kind] ?? []}
            change={(rows) => update({ rows: { ...w.rows, [kind]: rows } })}
            media={source.media}
            folder={folder}
            busy={locked}
          />
        )}
      </div>
    </fieldset>
  );
}
