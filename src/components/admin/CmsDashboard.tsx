import { aureliaSlug, assets as aureliaAssets, workspace as aureliaWorkspace } from "@/lib/aurelia";
import type { UpcomingProject } from "@/lib/projects";
import { auditLinks, catalogue, checkSeo, pageSuggestion, projectEntry, resolveSeo, type Entry, type Policy, type SeoConfig } from "@/lib/seo";
import { InfrastructureTimeline } from "@/components/site/InfrastructureTimeline";
import { infrastructureSettings } from "@/lib/home-growth";
import { activeUpdates, newUpdate, phases, timelineError, type Timeline, type Update } from "@/lib/infrastructure";
import {
  getLiving,
  editLiving,
  livingOrder,
  livingError,
  type Living,
  type LivingRow,
} from "@/lib/art-living";
import { JournalManager } from "./JournalManager";
import { isJournal, journalError } from "@/lib/journal";
import { ProjectWorkspaceEditor } from "./ProjectWorkspaceEditor";
import { workspaceInvalidLinks } from "@/lib/project-workspace";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Home,
  Building2,
  FileText,
  Images,
  FolderOpen,
  Menu,
  PanelBottom,
  Inbox,
  Megaphone,
  MessageCircle,
  Share2,
  Phone,
  Search,
  Scale,
  Palette,
  Shield,
  Settings,
  History,
  Download,
  LogOut,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Upload,
  Copy,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import {
  initialCms,
  newBlock,
  newProjectExtra,
  safeLink,
  safeImage,
  invalidCmsImages,
  type Cms,
  type Block,
  type GalleryItem,
  type LinkItem,
  type Media,
  type Page,
  type Popup,
} from "@/lib/cms";
import { copyFieldPresentation } from "@/lib/copy-editor-fields";
import { imageDisclosure, type ImageDisclosureOverride } from "@/lib/image-disclosure";
import { ARTIST_LABEL } from "@/lib/site";
import { company, aboutDefault, aboutProjects, aboutHero, aboutCopy } from "@/lib/about-copy";
import { COPY_FIELDS } from "@/lib/cms-copy.generated-data";
import {
  getHomeFaq,
  regularHomeBlocks,
  replaceHomeFaq,
  validateHomeFaq,
  withHomeFaqOrder,
  type HomeFaq,
} from "@/lib/home-faq";
import {
  getUpcomingSettings,
  getRegionalSettings,
  replaceGrowthBlock,
  replaceRegularHomeBlocks,
  withHomeGrowthOrder,
  validateGrowth,
  newDevelopment,
  regionalPageSlug,
  developmentCategories,
  developmentStatuses,
  type RegionalDevelopment,
  type UpcomingSettings,
  type RegionalSettings,
} from "@/lib/home-growth";
import { IMAGES, GALLERY_THEMES, LOGO_URL, EMBLEM_URL } from "@/lib/images";
import { BrandLogo, logoHeight } from "@/components/site/BrandLogo";
import { db, ensure, readAdminCms, saveCms, uploadMedia, registerMedia } from "@/lib/cms-admin";
import { projectsQuery } from "@/lib/projects.functions";
import { cmsQuery } from "@/lib/cms.functions";
import { socialUrl, socialPlatforms } from "@/lib/footer-contact";
import { galleryCover, coverKeys, positions, resetCover } from "@/lib/gallery-cover";
import { GalleryBackground } from "@/components/site/GalleryBackground";
import { MediaImageField, usePendingMediaUpload } from "./MediaImageField";
import "./cms-admin.css";

const entries = [
  ["Dashboard", LayoutDashboard],
  ["Homepage Builder", Home],
  ["Projects", Building2],
  ["Upcoming Projects", Building2],
  ["Regional Developments", MapPin],
  ["Pages", FileText],
  ["Blog Management", FileText],
  ["Gallery", Images],
  ["Media Library", FolderOpen],
  ["Header & Navigation", Menu],
  ["Footer", PanelBottom],
  ["Enquiries", Inbox],
  ["Popups", Megaphone],
  ["WhatsApp", MessageCircle],
  ["Social Media", Share2],
  ["Contact Information", Phone],
  ["SEO", Search],
  ["Legal Pages", Scale],
  ["Brand", Palette],
  ["Admin & Security", Shield],
  ["Settings", Settings],
  ["Activity Log", History],
  ["Backup & Export", Download],
] as const;
type Tab = (typeof entries)[number][0];
const input = (v: unknown) => (typeof v === "string" ? v : String(v ?? ""));
function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: unknown;
  onChange: (v: string) => void;
  type?: string | undefined;
}) {
  return (
    <label className="aa-field">
      <span>{label}</span>
      {type === "textarea" ? (
        <textarea rows={4} value={input(value)} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type={type} value={input(value)} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}
function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="aa-toggle">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}
function Button({
  children,
  onClick,
  primary = false,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  const uploading = usePendingMediaUpload();
  return (
    <button
      type="button"
      className={primary ? "aa-button aa-primary" : "aa-button"}
      onClick={onClick}
      disabled={disabled || uploading}
    >
      {children}
    </button>
  );
}
function Panel({ title, children, desc }: { title: string; children: ReactNode; desc?: string }) {
  return (
    <section className="aa-panel">
      <h2>{title}</h2>
      {desc && <p className="aa-muted">{desc}</p>}
      <div className="aa-panel-body">{children}</div>
    </section>
  );
}
function move<T>(items: T[], i: number, d: number) {
  const out = [...items];
  const j = i + d;
  if (j < 0 || j >= out.length) return out;
  [out[i], out[j]] = [out[j]!, out[i]!];
  return out;
}
function useEditor<K extends keyof Cms>(key: K, source: Cms, refresh: () => Promise<unknown>) {
  const [value, setValue] = useState<Cms[K]>(source[key]);
  const [busy, setBusy] = useState(false);
  const serialized = JSON.stringify(source[key]);
  useEffect(() => setValue(JSON.parse(serialized) as Cms[K]), [serialized, key]);
  const save = async (publish: boolean) => {
    if (publish && key === "pages") {
      const error = journalError(value as Cms["pages"]);
      if (error) {
        toast.error(error);
        return;
      }
    }
    if (publish && invalidCmsImages(key, value)) {
      toast.error(
        "Check image URLs before publishing. Use a direct HTTPS link or a site image path.",
      );
      return;
    }
    if (
      publish &&
      key === "projects" &&
      Object.values(value as Cms["projects"]).some((project) =>
        workspaceInvalidLinks(project.workspace),
      )
    ) {
      toast.error("Virtual tour links must use a valid HTTPS URL.");
      return;
    }
    setBusy(true);
    try {
      await saveCms(key, value, publish);
      await refresh();
      toast.success(publish ? "Published to website" : "Draft saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };
  return { value, setValue, save, busy };
}
export function SeoDashboard({
  source,
  published,
  projects,
  refresh,
}: {
  source: Cms;
  published: Cms;
  projects: UpcomingProject[];
  refresh: () => Promise<unknown>;
}) {
  const e = useEditor("seo", source, refresh);
  const s = e.value;
  const [path, setPath] = useState("/");
  const [term, setTerm] = useState("");
  const [filter, setFilter] = useState("All");
  const data = { ...published, seo: s };
  const entries = catalogue(data, projects);
  const rows = entries.map((row) => resolveSeo(s, row));
  const titles = new Map<string, number>();
  rows.forEach((r) =>
    titles.set(r.title.toLowerCase(), (titles.get(r.title.toLowerCase()) || 0) + 1),
  );
  const duplicate = (r: Entry) => (titles.get(r.title.toLowerCase()) || 0) > 1;
  const selected = entries.find((v) => v.path === path) || entries[0]!;
  const url = selected.path;
  const rule = s.rules?.[url] || {};
  const result = resolveSeo(s, selected);
  const patch = (fields: Partial<SeoConfig>) => e.setValue((prev) => ({ ...prev, ...fields }));
  const update = (fields: Policy) =>
    e.setValue((prev) => ({
      ...prev,
      rules: { ...prev.rules, [url]: { ...prev.rules?.[url], ...fields } },
    }));
  const errors = checkSeo(s, entries);
  const redirects = s.redirects || [];
  const unmatched = auditLinks(published, entries);
  const filters: Record<string, (r: typeof result) => boolean> = {
    All: () => true,
    "In sitemap": (r) => r.included,
    Noindex: (r) => r.noindex,
    "Missing titles": (r) => !r.title.trim(),
    "Missing descriptions": (r) => !r.description.trim(),
    "Missing canonical": (r) => !r.canonical,
    "Duplicate titles": duplicate,
    "Missing alt": (r) => r.missingAlt > 0,
  };
  const matches = rows.filter(
    (r) =>
      filters[filter]!(r) &&
      (r.path + " " + r.title).toLowerCase().includes(term.trim().toLowerCase()),
  );
  return (
    <Panel
      title="SEO & indexing"
      desc="Published pages with your current SEO settings. Counts show the expected sitemap, not Google index coverage. Save draft keeps changes private."
    >
      <div className="aa-actions" style={{ flexWrap: "wrap" }}>
        {Object.entries(filters).map(([label, fn]) => (
          <Button
            key={label}
            primary={filter === label}
            onClick={() => {
              setFilter(label);
              setTerm("");
            }}
          >
            {label} · {rows.filter(fn).length}
          </Button>
        ))}
      </div>
      <p className="aa-muted">
        <a className="underline" href="/sitemap.xml" target="_blank" rel="noreferrer">
          Live sitemap ↗
        </a>{" "}
        ·{" "}
        <a className="underline" href="/robots.txt" target="_blank" rel="noreferrer">
          Crawler rules ↗
        </a>
      </p>
      <details className="aa-compact-settings">
        <summary>Global SEO and domain</summary>
        <div className="aa-grid">
          <Field
            label="Primary HTTPS domain (blank uses the Lovable site)"
            value={s.canonical}
            onChange={(canonical) => patch({ canonical: canonical.trim() })}
          />
          <Toggle
            label="Discourage indexing of the entire website"
            value={s.noindex}
            onChange={(noindex) => patch({ noindex })}
          />
          <Field
            label="Homepage SEO title"
            value={s.title}
            onChange={(title) => patch({ title })}
          />
          <Field
            label="Homepage meta description"
            type="textarea"
            value={s.description}
            onChange={(description) => patch({ description })}
          />
          <MediaImageField
            label="Default social image"
            media={source.media}
            value={s.image}
            onChange={(image) => patch({ image })}
          />
        </div>
        <p className="aa-muted">
          Organization details come from Brand, Contact Information and Social Media. Only use a
          domain that already serves this website.
        </p>
      </details>
      {s.noindex && (
        <p role="alert" className="aa-error">
          All pages are set to noindex. Publishing will empty the sitemap.
        </p>
      )}
      <Field label="Find by URL or title" value={term} onChange={setTerm} />
      <div style={{ maxHeight: 230, overflow: "auto", border: "1px solid #ddd", borderRadius: 8 }}>
        {matches.map((r) => (
          <button
            key={r.path}
            type="button"
            style={{
              display: "block",
              textAlign: "left",
              padding: 10,
              width: "100%",
              overflowWrap: "anywhere",
              background: r.path === url ? "#ece8d6" : "transparent",
              borderBottom: "1px solid #ddd",
            }}
            onClick={() => setPath(r.path)}
          >
            <strong>{r.title}</strong>
            <br />
            <small>
              {r.path} · {r.noindex ? "Noindex" : r.included ? "In sitemap" : "Excluded"}
              {duplicate(r) ? " · Duplicate title" : ""}
              {r.missingAlt ? " · Missing alt × " + r.missingAlt : ""}
            </small>
          </button>
        ))}
        {!matches.length && <p>No matching pages.</p>}
      </div>
      <div className="aa-card" key={url} style={{ overflowWrap: "anywhere" }}>
        <p>
          <strong>{url}</strong> ·{" "}
          <a className="underline" target="_blank" rel="noreferrer" href={url}>
            View published page ↗
          </a>
        </p>
        <h3>Search preview</h3>
        <small>{result.canonical}</small>
        <p style={{ color: "#193589", fontSize: 19 }}>{result.title}</p>
        <p>{result.description}</p>
        <p className="aa-muted">
          Title {result.title.length} characters · Description {result.description.length}{" "}
          characters. Search engines can rewrite this preview.
        </p>
        <p className="aa-muted">
          Empty overrides use the original editor or automatic suggestion. Overrides take priority
          until cleared.
        </p>
        <div className="aa-grid">
          <Field
            label="SEO title override"
            value={rule.title || ""}
            onChange={(title) => update({ title })}
          />
          <Field
            label="Meta description override"
            type="textarea"
            value={rule.description || ""}
            onChange={(description) => update({ description })}
          />
          <MediaImageField
            label="Social image override"
            media={source.media}
            value={rule.image || ""}
            onChange={(image) => update({ image })}
          />
          <label className="aa-field">
            Canonical page
            <select
              value={rule.canonicalPath || ""}
              onChange={(ev) => update({ canonicalPath: ev.target.value })}
            >
              <option value="">Automatic · {url}</option>
              {entries
                .filter((x) => x.path !== url)
                .map((x) => (
                  <option key={x.path} value={x.path}>
                    {x.path}
                  </option>
                ))}
            </select>
          </label>
          <Toggle
            label="Noindex this page"
            value={!!rule.noindex}
            onChange={(noindex) => update({ noindex })}
          />
          <Toggle
            label="Include in sitemap when eligible"
            value={!rule.exclude}
            onChange={(v) => update({ exclude: !v })}
          />
          {/^\/(blog|projects|pages)\//.test(url) && (
            <Toggle
              label="Automatic related links"
              value={!rule.disableLinks}
              onChange={(v) => update({ disableLinks: !v })}
            />
          )}
        </div>
        {result.missingAlt > 0 && (
          <p>
            Review {result.missingAlt} missing image descriptions in the original page, gallery or
            project editor.
          </p>
        )}
        <Button
          onClick={() => update({ title: "", description: "", image: "", canonicalPath: "" })}
        >
          Restore automatic metadata
        </Button>
      </div>
      <details className="aa-compact-settings">
        <summary>Internal links and 301 redirects</summary>
        <p>Privacy policy · /pages/privacy</p>
        {!rows.some((r) => r.path === "/pages/privacy") && (
          <p className="aa-error">Publish /pages/privacy under Legal Pages.</p>
        )}
        <p>
          Unmatched paths in navigation, footer and CMS buttons · {unmatched.join(", ") || "None"}
        </p>
        <p className="aa-muted">
          Checks known paths against published content. External links and HTTP response codes are
          not tested. Add old /pages/, /projects/ or /blog/ addresses only after retiring them.
          Redirects apply on direct requests that return 404.
        </p>
        {redirects.map((r, i) => (
          <div key={i} className="aa-grid">
            <Field
              label="Old path"
              value={r.from}
              onChange={(from) =>
                patch({ redirects: redirects.map((a, j) => (j === i ? { ...a, from } : a)) })
              }
            />
            <label className="aa-field">
              Destination
              <select
                value={r.to}
                onChange={(ev) =>
                  patch({
                    redirects: redirects.map((a, j) =>
                      j === i ? { ...a, to: ev.target.value } : a,
                    ),
                  })
                }
              >
                {entries.map((x) => (
                  <option key={x.path} value={x.path}>
                    {x.path}
                  </option>
                ))}
              </select>
            </label>
            <Button onClick={() => patch({ redirects: redirects.filter((_, j) => j !== i) })}>
              Remove redirect
            </Button>
          </div>
        ))}
        <Button onClick={() => patch({ redirects: [...redirects, { from: "", to: "/" }] })}>
          Add redirect
        </Button>
      </details>
      {errors.map((v, i) => (
        <p key={i} role="alert" className="aa-error">
          {v}
        </p>
      ))}
      <Actions
        busy={e.busy}
        save={(publish) => {
          if (publish && errors.length) {
            toast.error(errors[0]);
            return;
          }
          if (
            publish &&
            s.noindex &&
            !confirm("Exclude the entire site from search and empty its sitemap?")
          )
            return;
          void e.save(publish);
        }}
      />
    </Panel>
  );
}

function Actions({ save, busy }: { save: (p: boolean) => void; busy: boolean }) {
  const uploading = usePendingMediaUpload();
  return (
    <div className="aa-actions">
      <Button disabled={busy || uploading} onClick={() => save(false)}>
        <Save size={15} /> Save draft
      </Button>
      <Button disabled={busy || uploading} primary onClick={() => save(true)}>
        {uploading ? "Uploading image…" : busy ? "Saving…" : "Publish changes"}
      </Button>
    </div>
  );
}
function AssetField({
  label,
  value,
  onChange,
  media,
  kind = "image",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  media: Media[];
  kind?: string;
}) {
  if (kind === "image")
    return <MediaImageField label={label} value={value ?? ""} onChange={onChange} media={media} />;
  return (
    <div>
      <Field label={label + " (HTTPS URL)"} value={value} onChange={onChange} />
      <select
        aria-label={"Select " + label + " from library"}
        value=""
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Choose from media library</option>
        {media
          .filter((m) => kind === "any" || m.type.startsWith(kind))
          .map((m) => (
            <option key={m.id} value={m.url}>
              {m.name}
            </option>
          ))}
      </select>
    </div>
  );
}
export function DisclosureFields({
  source,
  brand,
  patch,
}: {
  source: Cms;
  brand: Cms["brand"];
  patch: (change: Partial<Cms["brand"]>) => void;
}) {
  const [selected, setSelected] = useState("");
  const url = safeImage(selected);
  const overrides = brand.imageDisclosures ?? {};
  const override = url && Object.hasOwn(overrides, url) ? overrides[url] : undefined;
  const choices = [
    ...Object.values(IMAGES).map((p) => ({ url: source.photos[p.src] || p.src, name: p.title })),
    { url: source.hero.image, name: "Homepage hero" },
    { url: source.hero.mobile, name: "Homepage mobile hero" },
    ...source.hero.slides.map((url, i) => ({ url, name: "Hero slide " + (i + 1) })),
    ...source.gallery.map((g) => ({ url: source.photos[g.src] || g.src, name: g.title })),
    ...source.media
      .filter((m) => m.type.startsWith("image/"))
      .map((m) => ({ url: m.url, name: m.name })),
    ...Object.keys(overrides).map((url) => ({ url, name: "Saved image override" })),
  ].filter((item) => safeImage(item.url));
  const unique = [...new Map(choices.map((item) => [safeImage(item.url), item])).values()];
  const changeOverride = (change: ImageDisclosureOverride) => {
    if (!url) return;
    patch({ imageDisclosures: { ...overrides, [url]: { ...override, ...change } } });
  };
  return (
    <section className="aa-card aa-disclosure-settings" aria-labelledby="image-disclosure-heading">
      <h3 id="image-disclosure-heading" className="aa-editor-heading">
        Image disclosure settings
      </h3>
      <p className="aa-muted">
        Keep labels enabled for concept renders. Hide labels only for genuine photos; explanatory
        project notices and legal pages are not affected.
      </p>
      <div className="aa-grid">
        <Toggle
          label="Show image disclosure by default"
          value={brand.imageDisclosureVisible !== false}
          onChange={(imageDisclosureVisible) => patch({ imageDisclosureVisible })}
        />
        <Field
          label="Default disclosure text (optional)"
          value={brand.imageDisclosureText ?? ""}
          onChange={(imageDisclosureText) => patch({ imageDisclosureText })}
        />
        <p className="aa-muted aa-wide">
          Default: {ARTIST_LABEL}. Leave the text blank to retain existing labels.
        </p>
      </div>
      <details className="aa-compact-settings">
        <summary>
          Individual image settings <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <div className="aa-grid">
          <label className="aa-field">
            Select image
            <select
              value={url && unique.some((item) => safeImage(item.url) === url) ? url : ""}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="">Choose an image</option>
              {unique.map((item) => (
                <option key={safeImage(item.url)} value={safeImage(item.url)}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <Field label="Or paste exact image URL" value={selected} onChange={setSelected} />
          {url && (
            <>
              <label className="aa-field">
                Image label visibility
                <select
                  value={
                    override?.visible === false
                      ? "hide"
                      : override?.visible === true
                        ? "show"
                        : "default"
                  }
                  onChange={(e) => {
                    const next = e.target.value;
                    if (next === "default") {
                      const updated = { ...override };
                      delete updated.visible;
                      const remaining = { ...overrides };
                      if (updated.text) remaining[url] = updated;
                      else delete remaining[url];
                      patch({ imageDisclosures: remaining });
                    } else changeOverride({ visible: next === "show" });
                  }}
                >
                  <option value="default">Use default</option>
                  <option value="show">Show label</option>
                  <option value="hide">Hide label</option>
                </select>
              </label>
              <Field
                label="Custom image disclosure (optional)"
                value={override?.text ?? ""}
                onChange={(text) => changeOverride({ text })}
              />
              <div className="aa-disclosure-preview aa-wide">
                <img src={url} alt="Selected image preview" loading="lazy" />
                {imageDisclosure(brand, url) && <span>{imageDisclosure(brand, url)}</span>}
              </div>
              <div className="aa-wide">
                <Button
                  disabled={!override}
                  onClick={() => {
                    const next = { ...overrides };
                    delete next[url];
                    patch({ imageDisclosures: next });
                  }}
                >
                  Reset image settings
                </Button>
              </div>
            </>
          )}
        </div>
      </details>
    </section>
  );
}
export function BrandEditor({ source, refresh }: { source: Cms; refresh: () => Promise<unknown> }) {
  const e = useEditor("brand", source, refresh);
  const brand = { ...initialCms.brand, ...e.value };
  const [uploading, setUploading] = useState("");
  const [newMedia, setNewMedia] = useState<Media[]>([]);
  const [imageErrors, setImageErrors] = useState<Record<string, string>>({});
  const patch = (change: Partial<Cms["brand"]>) => e.setValue((old) => ({ ...old, ...change }));
  const assets = [
    ...source.media,
    ...newMedia.filter((m) => !source.media.some((x) => x.id === m.id)),
  ];
  const valid = (url: string, fallback: string) => url === fallback || !!safeImage(url);
  async function upload(key: "logo" | "emblem" | "favicon", file?: File) {
    if (!file || uploading) return;
    setUploading(key);
    try {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 50 * 1024 * 1024
      )
        throw new Error("Choose a JPG, PNG or WebP image up to 50 MB.");
      // Decode before uploading so a broken file never becomes the live logo.
      const url = URL.createObjectURL(file);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        if (!image.naturalWidth || !image.naturalHeight) throw new Error("Invalid image");
      } finally {
        URL.revokeObjectURL(url);
      }
      const item = await uploadMedia(file, "Brand");
      await registerMedia(item);
      setNewMedia((old) => [...old, item]);
      patch({ [key]: item.url });
      toast.success("Logo uploaded. Publish changes to update the website.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading("");
    }
  }
  const disabled = !!uploading || e.busy;
  const logoFields = [
    { key: "emblem", label: "Header logo", fallback: EMBLEM_URL },
    { key: "logo", label: "Footer logo", fallback: LOGO_URL },
    { key: "favicon", label: "Favicon", fallback: initialCms.brand.favicon },
  ] as const;
  const invalid =
    !valid(brand.logo, LOGO_URL) ||
    !valid(brand.emblem, EMBLEM_URL) ||
    !!(brand.favicon && !safeImage(brand.favicon));
  return (
    <Panel
      title="Brand appearance"
      desc="Upload separate logos for the light header and dark footer. Transparent PNG or WebP works best. Images keep their original proportions."
    >
      <fieldset disabled={disabled} className="aa-brand-editor">
        <div className="aa-grid">
          {(["name", "wordmark", "tagline", "primary", "background", "gold"] as const).map(
            (key) => (
              <Field
                key={key}
                label={key}
                value={brand[key]}
                onChange={(x) => patch({ [key]: x })}
              />
            ),
          )}
        </div>
        <div className="aa-grid">
          {logoFields.map(({ key, label, fallback }) => (
            <div key={key} className="aa-card">
              <h3>{label}</h3>
              <label className="aa-field">
                <span>{uploading === key ? "Uploading…" : "Upload JPG, PNG or WebP"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(ev) => {
                    const file = ev.target.files?.[0];
                    ev.target.value = "";
                    void upload(key, file);
                  }}
                />
              </label>
              <Field label="Image URL" value={brand[key]} onChange={(x) => patch({ [key]: x })} />
              {safeImage(brand[key]) && imageErrors[key] !== brand[key] && (
                <img
                  className="sr-only"
                  key={brand[key]}
                  src={safeImage(brand[key])}
                  alt=""
                  onError={() => setImageErrors((old) => ({ ...old, [key]: brand[key] }))}
                />
              )}
              {imageErrors[key] === brand[key] && (
                <p className="aa-image-error">
                  This URL could not load. Upload the image or restore the original.
                </p>
              )}
              <select
                aria-label={"Select " + label + " from library"}
                value=""
                onChange={(ev) => patch({ [key]: ev.target.value })}
              >
                <option value="">Choose from media library</option>
                {assets
                  .filter((m) => m.type.startsWith("image/"))
                  .map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.name}
                    </option>
                  ))}
              </select>
              <Button onClick={() => patch({ [key]: fallback })}>Restore original</Button>
              {key === "logo" && (
                <>
                  <Field
                    label="Logo height (60–200 px)"
                    type="number"
                    value={brand.footerLogoHeight}
                    onChange={(x) => patch({ footerLogoHeight: Number(x) })}
                  />
                  <Toggle
                    label="Ivory background behind logo"
                    value={brand.footerLogoIvory}
                    onChange={(x) => patch({ footerLogoIvory: x })}
                  />
                </>
              )}
              {key === "emblem" && (
                <>
                  <Field
                    label="Logo height (28–60 px)"
                    type="number"
                    value={brand.headerLogoHeight}
                    onChange={(x) => patch({ headerLogoHeight: Number(x) })}
                  />
                  <Toggle
                    label="Full logo (hide separate Aarvana text)"
                    value={brand.headerFullLogo}
                    onChange={(x) => patch({ headerFullLogo: x })}
                  />
                </>
              )}
              <div
                className="aa-logo-preview"
                style={{ background: key === "logo" ? "#11291f" : "#f7f4ea" }}
              >
                <div
                  style={{
                    background: key === "logo" && brand.footerLogoIvory ? "#f7f4ea" : "transparent",
                    padding: key === "logo" && brand.footerLogoIvory ? 12 : 0,
                    maxWidth: "100%",
                  }}
                >
                  {(safeImage(brand[key]) || fallback) && (
                    <BrandLogo
                      src={safeImage(brand[key]) || fallback}
                      fallback={fallback}
                      alt={label}
                      height={
                        key === "logo"
                          ? logoHeight(brand.footerLogoHeight, 144, 60, 200)
                          : key === "emblem"
                            ? logoHeight(brand.headerLogoHeight, 48, 28, 60)
                            : 32
                      }
                      maxWidth={
                        key === "logo"
                          ? 280
                          : key === "emblem"
                            ? brand.headerFullLogo
                              ? 220
                              : 100
                            : 32
                      }
                    />
                  )}
                </div>
                {key === "emblem" && !brand.headerFullLogo && (
                  <span style={{ fontFamily: "Georgia, serif", letterSpacing: 2 }}>
                    {brand.wordmark}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        <DisclosureFields source={source} brand={brand} patch={patch} />
      </fieldset>
      {invalid && (
        <p className="aa-error">Choose a valid HTTPS image URL or restore the original logo.</p>
      )}
      <Actions save={e.save} busy={disabled || invalid} />
    </Panel>
  );
}

function ObjectEditor<K extends keyof Cms>({
  k,
  source,
  refresh,
  fields,
  title,
}: {
  k: K;
  source: Cms;
  refresh: () => Promise<unknown>;
  fields: { key: string; label: string; type?: string }[];
  title: string;
}) {
  const e = useEditor(k, source, refresh);
  const v = e.value as Record<string, unknown>;
  const change = (key: string, value: unknown) => e.setValue({ ...v, [key]: value } as Cms[K]);
  return (
    <Panel title={title}>
      <div className="aa-grid">
        {fields.map((f) =>
          f.type === "boolean" ? (
            <Toggle
              key={f.key}
              label={f.label}
              value={v[f.key] === true}
              onChange={(x) => change(f.key, x)}
            />
          ) : f.type === "image" || f.type === "video" || f.type === "application/pdf" ? (
            <AssetField
              key={f.key}
              label={f.label}
              value={input(v[f.key])}
              onChange={(x) => change(f.key, x)}
              media={source.media}
              kind={f.type}
            />
          ) : (
            <Field
              key={f.key}
              label={f.label}
              value={v[f.key]}
              type={f.type}
              onChange={(x) => change(f.key, f.type === "number" ? Number(x) : x)}
            />
          ),
        )}
      </div>
      <Actions {...e} />
    </Panel>
  );
}
function LinksEditor({
  k,
  source,
  refresh,
  title,
}: {
  k: "navigation" | "footerLinks" | "social";
  source: Cms;
  refresh: () => Promise<unknown>;
  title: string;
}) {
  const e = useEditor(k, source, refresh);
  const set = (i: number, patch: Partial<LinkItem>) =>
    e.setValue(e.value.map((v, j) => (i === j ? { ...v, ...patch } : v)));
  return (
    <Panel
      title={title}
      desc={
        k === "social"
          ? "Enter a profile URL (https:// or www.), enable Visible and publish. Enabled valid links appear as footer icons. Empty or hidden profiles stay off the website."
          : ""
      }
    >
      <div className="aa-list">
        {e.value.map((v, i) => (
          <div className="aa-row" key={i}>
            <Field label="Label" value={v.label} onChange={(x) => set(i, { label: x })} />
            <div className="min-w-0 flex-1">
              <Field
                label={k === "social" ? "Profile link" : "URL"}
                value={v.url}
                onChange={(x) => set(i, { url: x })}
              />
              {k === "social" && v.enabled && v.url.trim() && !socialUrl(v.url) && (
                <p className="aa-muted" role="status" style={{ color: "#a33b28" }}>
                  Enter a valid website link, e.g. instagram.com/yourprofile
                </p>
              )}
            </div>
            <Toggle label="Visible" value={v.enabled} onChange={(x) => set(i, { enabled: x })} />
            <div className="aa-controls">
              <Button onClick={() => e.setValue(move(e.value, i, -1))}>
                <ArrowUp size={15} />
              </Button>
              <Button onClick={() => e.setValue(move(e.value, i, 1))}>
                <ArrowDown size={15} />
              </Button>
              <Button onClick={() => e.setValue(e.value.filter((_, j) => j !== i))}>
                <Trash2 size={15} />
              </Button>
            </div>
          </div>
        ))}
      </div>
      {k === "social" && (
        <select
          aria-label="Add social platform"
          value=""
          onChange={(ev) => {
            if (ev.target.value)
              e.setValue([...e.value, { label: ev.target.value, url: "", enabled: true }]);
          }}
        >
          <option value="">Add a predefined platform</option>
          {socialPlatforms
            .filter((p) => !e.value.some((l) => l.label.trim().toLowerCase() === p.toLowerCase()))
            .map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
        </select>
      )}
      <Button onClick={() => e.setValue([...e.value, { label: "", url: "", enabled: true }])}>
        <Plus size={15} /> Add link
      </Button>
      <Actions {...e} />
    </Panel>
  );
}
export function CopyEditor({
  source,
  refresh,
  page,
  published,
  upcoming = [],
}: {
  source: Cms;
  refresh: () => Promise<unknown>;
  page: string;
  published?: Cms;
  upcoming?: ReadonlyArray<{ slug: string; name: string; location: string }>;
}) {
  const e = useEditor("copy", source, refresh);
  const [search, setSearch] = useState("");
  const [searchSnapshot, setSearchSnapshot] = useState<Record<string, string>>(
    {},
  );
  const [selectedPage, setSelectedPage] = useState("about");
  const selected = page === "built-in" ? selectedPage : page;
  const query = search.trim().toLowerCase();
  const [editing, setEditing] = useState(false);
  const about = selected === "about";
  const live = about ? published : undefined;
  const site = live ?? source;
  const projectRows = aboutProjects(site, upcoming);
  const publishedValues = Object.fromEntries(
    aboutCopy.map(({ key, text }) => [
      key,
      site.copy[key] ??
        (key === "about.3" ? aboutDefault(key, site.dharkot.visible) : text),
    ]),
  );
  const visibleOnAbout = (key: string) =>
    site.dharkot.visible || !["about.16", "about.23"].includes(key);
  const differences = aboutCopy.filter(({ key }) => visibleOnAbout(key)).filter(
    ({ key, text }) =>
      publishedValues[key] !==
      (e.value[key] ??
        (key === "about.3" ? aboutDefault(key, site.dharkot.visible) : text)),
  );
  const preview = !!live && !editing && differences.length > 0;
  const headings: Record<string, string | undefined> = {
    "Page hero": publishedValues["hero." + aboutHero[1]],
    "Who we are": publishedValues["about.1"],
    "Featured project": projectRows[0]?.name ?? "",
    Philosophy: [publishedValues["about.5"], publishedValues["about.6"]].join(
      " ",
    ),
    "Our projects": publishedValues["about.9"],
    "Company profile": publishedValues["about.12"],
  };
  const subtitles: Record<string, string | undefined> = {
    "Page hero": publishedValues["hero." + aboutHero[0]],
    "Who we are": publishedValues["about.0"],
    "Featured project": publishedValues["about.16"],
    Philosophy: publishedValues["about.4"],
    "Our projects": publishedValues["about.8"],
    "Company profile": publishedValues["about.11"],
  };
  const groups = new Map<
    string,
    { field: (typeof COPY_FIELDS)[number]; label: string; long: boolean }[]
  >();
  for (const entry of COPY_FIELDS) {
    const field =
      entry.key === "about.3"
        ? { ...entry, text: aboutDefault("about.3", site.dharkot.visible) }
        : entry;
    if (field.page !== selected) continue;
    if (about && !visibleOnAbout(field.key)) continue;
    const presentation = copyFieldPresentation(field);
    const extra = about
      ? [
          publishedValues[field.key],
          headings[presentation.group],
          ...(presentation.group === "Our projects"
            ? projectRows.map((p) => p.name + " " + p.location)
            : []),
          ...(presentation.group === "Company profile"
            ? company.map((c) => c.label + " " + c.value)
            : []),
        ]
      : [];
    const value = searchSnapshot[field.key] ?? e.value[field.key] ?? field.text;
    if (
      ![
        value,
        field.text,
        presentation.label,
        presentation.group,
        ...extra,
      ].some((x) => x?.toLowerCase().includes(query))
    )
      continue;
    const items = groups.get(presentation.group) ?? [];
    items.push({ field, label: presentation.label, long: presentation.long });
    groups.set(presentation.group, items);
  }
  return (
    <Panel
      title={live ? "About Us" : "Original page content"}
      desc={
        live
          ? "Section headings show the published website. Manage project names and visibility in Projects."
          : "Edit the existing text without changing the page layout."
      }
    >
      {page === "built-in" && (
        <label className="aa-field">
          Existing page
          <select
            value={selectedPage}
            onChange={(e) => {
              setSelectedPage(e.target.value);
              setEditing(false);
              setSearch("");
              setSearchSnapshot({});
            }}
          >
            <option value="about">About us</option>
            <option value="contact">Contact us</option>
          </select>
        </label>
      )}
      <Field
        label="Find text"
        value={search}
        onChange={(value) => {
          setSearchSnapshot(e.value);
          setSearch(value);
        }}
      />
      {live && (
        <div className="aa-actions">
          <a
            className="underline"
            href="/about"
            target="_blank"
            rel="noreferrer"
          >
            View About Us ↗
          </a>
          {differences.length > 0 ? (
            <>
              <span>
                {preview ? "Published text" : "Editing draft"} ·{" "}
                {differences.length} different fields
              </span>
              <Button
                onClick={() => {
                  setEditing(!editing);
                  setSearch("");
                  setSearchSnapshot({});
                }}
              >
                {preview ? "Edit draft" : "View published text"}
              </Button>
            </>
          ) : (
            <span>Text matches the published page</span>
          )}
        </div>
      )}
      {groups.size === 0 && <p className="aa-muted">No matching content.</p>}
      <div className="aa-copy-groups">
        {[...groups].map(([group, items]) => (
          <details
            key={selected + ":" + group + ":" + !!query}
            className="aa-compact-settings"
            open={query ? true : undefined}
          >
            <summary>
              {live ? (
                <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                  {subtitles[group] || group}
                  <small className="aa-muted block">{headings[group]}</small>
                </span>
              ) : (
                group
              )}{" "}
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="aa-grid">
              {items.map(({ field, label, long }) => (
                <div key={field.key} className={long ? "aa-wide" : undefined}>
                  {preview ? (
                    <div className="break-words">
                      <strong>{label}</strong>
                      <p>{publishedValues[field.key] || "(empty)"}</p>
                    </div>
                  ) : (
                    <Field
                      label={label}
                      value={e.value[field.key] ?? field.text}
                      type={long ? "textarea" : "text"}
                      onChange={(x) => {
                        if (live) setEditing(true);
                        e.setValue((old) => ({ ...old, [field.key]: x }));
                      }}
                    />
                  )}
                  {live &&
                    !preview &&
                    differences.some((d) => d.key === field.key) && (
                      <div className="aa-muted">
                        <p>
                          Published · {publishedValues[field.key] || "(empty)"}
                        </p>
                        <Button
                          onClick={() =>
                            e.setValue((old) => {
                              const next = { ...old };
                              if (Object.hasOwn(live.copy, field.key))
                                next[field.key] = live.copy[field.key]!;
                              else delete next[field.key];
                              return next;
                            })
                          }
                        >
                          Use published text
                        </Button>
                      </div>
                    )}
                </div>
              ))}
              {live && group === "Our projects" && (
                <ul className="aa-wide">
                  {projectRows.map((p) => (
                    <li key={p.key}>
                      {p.name} · {p.location}
                    </li>
                  ))}
                </ul>
              )}
              {about && group === "Company profile" && (
                <dl className="aa-wide">
                  {company.map(({ label, value }) => (
                    <div key={label}>
                      <dt className="font-semibold">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </details>
        ))}
      </div>
      {!preview && <Actions {...e} />}
    </Panel>
  );
}
function SectionOrder({
  source,
  refresh,
  project = false,
}: {
  source: Cms;
  refresh: () => Promise<unknown>;
  project?: boolean;
}) {
  const order = useEditor(project ? "dharkotOrder" : "homeOrder", source, refresh);
  const hidden = useEditor(project ? "dharkotHidden" : "homeHidden", source, refresh);
  const [drag, setDrag] = useState<number | null>(null);
  const sectionOrder = project
    ? (order.value.includes("workspace") ? order.value : [...order.value.slice(0, Math.max(0, order.value.indexOf("visit"))), "workspace", ...order.value.slice(Math.max(0, order.value.indexOf("visit")))])
    : livingOrder(withHomeGrowthOrder(withHomeFaqOrder(order.value)));
  return (
    <Panel
      title="Section ordering and visibility"
      desc="Drag sections, or use the arrow buttons. Existing section designs stay intact."
    >
      {sectionOrder.map((s, i) => (
        <div
          key={s}
          className="aa-row"
          draggable
          onDragStart={() => setDrag(i)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (drag === null) return;
            const arr = [...sectionOrder];
            const [v] = arr.splice(drag, 1);
            arr.splice(i, 0, v!);
            order.setValue(arr);
            setDrag(null);
          }}
        >
          <strong>
            {(
              {
                hero: "Hero Banner",
                overview: "Project Overview",
                masterplan: "Conceptual Master Plan",
                interiors: "Villa Interiors",
                lifestyle: "Outdoor Living & Lifestyle",
                location: "Location & Connectivity",
                questions: "Frequently Asked Questions",
                disclaimer: "Project Disclaimer",
                visit: "Schedule a Site Visit",
                workspace: "Explore the Project - Details Workspace",
                living: "The Art of Living",
                faq: "FAQ",
                upcoming: "Upcoming Projects",
                regional: "Regional Developments",
              } as Record<string, string>
            )[s] || s}
          </strong>
          <Toggle
            label="Visible"
            value={!hidden.value.includes(s)}
            onChange={(x) =>
              hidden.setValue(x ? hidden.value.filter((k) => k !== s) : [...hidden.value, s])
            }
          />
          <Button onClick={() => order.setValue(move(sectionOrder, i, -1))}>
            <ArrowUp size={15} />
          </Button>
          <Button onClick={() => order.setValue(move(sectionOrder, i, 1))}>
            <ArrowDown size={15} />
          </Button>
        </div>
      ))}
      <div className="aa-actions">
        <Button
          primary
          onClick={async () => {
            try {
              await saveCms(project ? "dharkotOrder" : "homeOrder", sectionOrder, true);
              await saveCms(project ? "dharkotHidden" : "homeHidden", hidden.value, true);
              await refresh();
              toast.success("Sections published");
            } catch (e) {
              toast.error(String(e));
            }
          }}
        >
          Publish layout
        </Button>
      </div>
    </Panel>
  );
}
function BlockEditor({
  items,
  set,
  media,
}: {
  items: Block[];
  set: (v: Block[]) => void;
  media: Media[];
}) {
  const patch = (i: number, v: Partial<Block>) =>
    set(items.map((b, j) => (i === j ? { ...b, ...v } : b)));
  return (
    <div className="aa-list">
      {items.map((b, i) => (
        <div key={b.id} className="aa-card">
          <div className="aa-controls">
            <Toggle label="Visible" value={b.visible} onChange={(x) => patch(i, { visible: x })} />
            <Button onClick={() => set(move(items, i, -1))}>
              <ArrowUp size={15} />
            </Button>
            <Button onClick={() => set(move(items, i, 1))}>
              <ArrowDown size={15} />
            </Button>
            <Button onClick={() => set([...items, { ...b, id: crypto.randomUUID() }])}>
              <Copy size={15} />
            </Button>
            <Button
              onClick={() => {
                if (confirm("Delete section?")) set(items.filter((_, j) => i !== j));
              }}
            >
              <Trash2 size={15} />
            </Button>
          </div>
          <div className="aa-grid">
            {b.image && <Field label="Section image alt text" value={b.imageAlt || ""} onChange={imageAlt=>patch(i,{imageAlt})}/>}
            <Field label="Heading" value={b.title} onChange={(x) => patch(i, { title: x })} />
            <Field
              label="Content"
              type="textarea"
              value={b.text}
              onChange={(x) => patch(i, { text: x })}
            />
            <AssetField
              label="Image"
              value={b.image}
              onChange={(x) => patch(i, { image: x })}
              media={media}
            />
            <Field
              label="Button label"
              value={b.button}
              onChange={(x) => patch(i, { button: x })}
            />
            <Field label="Button URL" value={b.link} onChange={(x) => patch(i, { link: x })} />
          </div>
        </div>
      ))}
      <Button onClick={() => set([...items, newBlock()])}>
        <Plus size={15} /> Add section
      </Button>
    </div>
  );
}
function InfrastructureEditor({
  regional,
  setRegional,
  media,
  save,
  busy,
}: Pick<
  Parameters<typeof GrowthEditor>[0],
  "regional" | "setRegional" | "media" | "save" | "busy"
>) {
  const t = infrastructureSettings(regional);
  const change = (patch: Partial<Timeline>) =>
    setRegional({ ...regional, infrastructure: { ...t, ...patch } });
  const [expanded, setExpanded] = useState("");
  const [preview, setPreview] = useState(false);
  const error = timelineError(t);
  function add() {
    const item = newUpdate();
    change({ items: [...t.items, item] });
    setExpanded(item.id);
  }
  return (
    <Panel
      title="Infrastructure Updates"
      desc="Growth & Connectivity only, between the banner and development cards. Saving or publishing includes the other Growth, homepage FAQ and extra section changes."
    >
      <Toggle
        label="Show infrastructure timeline"
        value={t.enabled}
        onChange={(enabled) => change({ enabled })}
      />
      {!regional.visible && (
        <p className="aa-muted">
          The regional page is hidden. Enable it in Regional Developments → Section settings.
        </p>
      )}
      <details className="aa-compact-settings">
        <summary>
          Timeline heading and behaviour <ChevronDown size={16} />
        </summary>
        <div className="aa-grid">
          <Field
            label="Section label"
            value={t.eyebrow}
            onChange={(eyebrow) => change({ eyebrow })}
          />
          <Field label="Heading" value={t.heading} onChange={(heading) => change({ heading })} />
          <Field
            label="Italic heading"
            value={t.accent}
            onChange={(accent) => change({ accent })}
          />
          <Field
            label="Introduction"
            type="textarea"
            value={t.intro}
            onChange={(intro) => change({ intro })}
          />
          <Field
            label="Dates and image disclaimer"
            type="textarea"
            value={t.note}
            onChange={(note) => change({ note })}
          />
          <Toggle
            label="Follow scroll on desktop"
            value={t.followScroll}
            onChange={(followScroll) => change({ followScroll })}
          />
        </div>
      </details>
      <div className="aa-actions">
        <Button primary disabled={busy} onClick={add}>
          <Plus size={16} /> Add infrastructure update
        </Button>
        <Button onClick={() => setPreview(!preview)}>
          {preview ? "Close preview" : "Preview timeline"}
        </Button>
      </div>
      {preview &&
        (activeUpdates(t).length ? (
          <InfrastructureTimeline settings={{ ...t, followScroll: false }} />
        ) : (
          <p>Enable the timeline and complete a visible update to preview it.</p>
        ))}
      <p className="aa-muted">
        New updates start hidden. Use an official report link and its publication or opening date.
        Replace illustrations with licensed project photos as needed.
      </p>
      {t.items.map((item, i) => {
        const edit = (patch: Partial<Update>) =>
          change({ items: t.items.map((r) => (r.id === item.id ? { ...r, ...patch } : r)) });
        const name = item.title || "Untitled update";
        return (
          <div key={item.id} className="aa-card">
            <div className="aa-actions" style={{ flexWrap: "wrap" }}>
              <Button onClick={() => setExpanded(expanded === item.id ? "" : item.id)}>
                {expanded === item.id ? "Close" : "Edit"} {i + 1} · {name}
              </Button>
              <span className="aa-muted">{item.visible ? item.status : "Hidden"}</span>
              <Button disabled={!i} onClick={() => change({ items: move(t.items, i, -1) })}>
                Move up
              </Button>
              <Button
                disabled={i === t.items.length - 1}
                onClick={() => change({ items: move(t.items, i, 1) })}
              >
                Move down
              </Button>
              <Button
                onClick={() => {
                  if (window.confirm("Remove " + name + " from the infrastructure timeline?"))
                    change({ items: t.items.filter((r) => r.id !== item.id) });
                }}
              >
                Delete
              </Button>
            </div>
            {expanded === item.id && (
              <div className="aa-grid">
                <Toggle
                  label="Show this update"
                  value={item.visible}
                  onChange={(visible) => edit({ visible })}
                />
                <Field
                  label="Infrastructure project name"
                  value={item.title}
                  onChange={(title) => edit({ title })}
                />
                <Field
                  label="Short image caption"
                  value={item.caption}
                  onChange={(caption) => edit({ caption })}
                />
                <label className="aa-field">
                  Project status
                  <select
                    value={item.status}
                    onChange={(e) => edit({ status: e.target.value as Update["status"] })}
                  >
                    {phases.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <Field
                  label="Report or opening date"
                  type="date"
                  value={item.date}
                  onChange={(date) => edit({ date })}
                />
                <Field
                  label="Update description"
                  type="textarea"
                  value={item.description}
                  onChange={(description) => edit({ description })}
                />
                <MediaImageField
                  label="Infrastructure image"
                  value={item.image}
                  onChange={(image) => edit({ image })}
                  media={media}
                  folder="Regional infrastructure"
                />
                <Field
                  label="Infrastructure image alt text"
                  value={item.alt}
                  onChange={(alt) => edit({ alt })}
                />
                <Field
                  label="Official source URL (HTTPS)"
                  value={item.source}
                  onChange={(source) => edit({ source })}
                />
                <Field
                  label="Source button text"
                  value={item.linkText}
                  onChange={(linkText) => edit({ linkText })}
                />
              </div>
            )}
          </div>
        );
      })}
      {error && <p role="alert">{error}</p>}
      <Actions busy={busy} save={save} />
    </Panel>
  );
}

function GrowthEditor({
  upcoming,
  regional,
  setUpcoming,
  setRegional,
  media,
  pageSlug,
  save,
  busy,
}: {
  upcoming: UpcomingSettings;
  regional: RegionalSettings;
  setUpcoming: (next: UpcomingSettings) => void;
  setRegional: (next: RegionalSettings) => void;
  media: Media[];
  pageSlug: string;
  save: (publish: boolean) => void;
  busy: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const current = regional.developments.find((d) => d.id === selected);
  const patch = (next: Partial<RegionalDevelopment>) =>
    setRegional({
      ...regional,
      developments: regional.developments.map((d) => (d.id === selected ? { ...d, ...next } : d)),
    });
  const create = () => {
    const d = newDevelopment();
    setRegional({ ...regional, developments: [...regional.developments, d] });
    setSelected(d.id);
    setSearch("");
  };
  const hero = regional.regionalHero ?? {};
  const updateHero = (changes: NonNullable<RegionalSettings["regionalHero"]>) =>
    setRegional({ ...regional, regionalHero: { ...hero, ...changes } });
  const error = validateGrowth(upcoming, regional);
  const uploading = usePendingMediaUpload();
  return (
    <>
      <Panel
        title="Upcoming Projects — homepage"
        desc="The cards use the existing Aarvana project records. Add, edit, publish and reorder projects in the Upcoming Projects sidebar tab. Use project placement to choose Featured or Upcoming, without duplicates."
      >
        <details className="aa-compact-settings">
          <summary>
            Upcoming section settings <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <div className="aa-grid">
            <div className="aa-wide">
              <Toggle
                label="Show Upcoming Projects section"
                value={upcoming.visible}
                onChange={(visible) => setUpcoming({ ...upcoming, visible })}
              />
            </div>
            <Field
              label="Upcoming Projects heading"
              value={upcoming.title}
              onChange={(title) => setUpcoming({ ...upcoming, title })}
            />
            <Field
              label="Upcoming Projects introduction"
              value={upcoming.text}
              type="textarea"
              onChange={(text) => setUpcoming({ ...upcoming, text })}
            />
          </div>
        </details>
        <Actions save={save} busy={busy} />
      </Panel>
      <InfrastructureEditor regional={regional} setRegional={setRegional} media={media} save={save} busy={busy} />
      <Panel
        title="Regional Developments"
        desc="Manage independent third-party developments. Only visible records with a name, location, summary and HTTPS source appear on the live website. Draft and publish actions save these sections together with the homepage FAQ and extra sections."
      >
        <div className="aa-card">
          <h3>Hero Background</h3>
          <p className="aa-muted">Growth &amp; Connectivity only. One upload covers both screen sizes until you add a second. Save or publish with the section controls below.</p>
          <div className="aa-grid">
            {(["desktop", "mobile"] as const).map(device => (
              <div key={device}>
                <MediaImageField
                  label={device === "desktop" ? "Growth desktop banner" : "Growth mobile banner"}
                  value={hero[device] || ""}
                  onChange={url => updateHero({ [device]: url })}
                  media={media}
                  folder="Regional Developments"
                />
                {!hero[device] && (
                  <img src={safeImage(hero.desktop || hero.mobile || "") || IMAGES.entranceRoad.src}
                    alt={device + " fallback"} loading="lazy" style={{ width: "100%", height: 120, objectFit: "contain" }} />
                )}
              </div>
            ))}
            <label className="aa-field">Image position
              <select value={hero.position || "center"} onChange={e => updateHero({ position: e.target.value })}>
                {positions.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="aa-field">Extra darkness ({hero.shade || 0}%)
              <input type="range" min="0" max="75" step="5" value={hero.shade || 0}
                onChange={e => updateHero({ shade: Number(e.target.value) })} />
            </label>
            <Field label="Growth banner alt text" value={hero.alt || ""} onChange={alt => updateHero({ alt })} />
          </div>
          <button type="button" className="aa-button" onClick={() => setRegional({ ...regional, regionalHero: {} })}>
            Reset hero to default
          </button>
        </div>
        <details className="aa-compact-settings">
          <summary>
            Section settings <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <div className="aa-grid">
            <Field
              label="Regional section heading"
              value={regional.title}
              onChange={(title) => setRegional({ ...regional, title })}
            />
            <Field
              label="Homepage card limit (1–12)"
              value={regional.homeLimit}
              type="number"
              onChange={(v) =>
                setRegional({ ...regional, homeLimit: Math.min(12, Math.max(1, Number(v) || 1)) })
              }
            />
            <Field
              label="Regional introduction"
              value={regional.text}
              type="textarea"
              onChange={(text) => setRegional({ ...regional, text })}
            />
            <div className="aa-list">
              <Toggle
                label="Publish regional section and page"
                value={regional.visible}
                onChange={(visible) => setRegional({ ...regional, visible })}
              />
              <Toggle
                label="Show Growth & Connectivity in menu"
                value={regional.navigation}
                onChange={(navigation) => setRegional({ ...regional, navigation })}
              />
              <a href={"/pages/" + pageSlug} target="_blank" rel="noreferrer" className="aa-muted">
                Open published page <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </details>
        <div className="aa-growth-toolbar">
          <Field label="Search developments" value={search} onChange={setSearch} />
          <Button primary disabled={busy || regional.developments.length >= 60} onClick={create}>
            <Plus size={15} /> Add development
          </Button>
        </div>
        <div className="aa-growth-list">
          {regional.developments
            .map((d, i) => ({ d, i }))
            .filter(({ d }) =>
              (d.title + " " + d.location + " " + d.category)
                .toLowerCase()
                .includes(search.toLowerCase()),
            )
            .map(({ d, i }) => (
              <div
                key={d.id}
                className={"aa-growth-row" + (selected === d.id ? " aa-growth-selected" : "")}
              >
                {safeImage(d.image) ? (
                  <img src={safeImage(d.image)} alt="" loading="lazy" />
                ) : (
                  <div className="aa-growth-placeholder">
                    <MapPin size={22} />
                  </div>
                )}
                <div className="aa-growth-meta">
                  <strong>{d.title || "Untitled development"}</strong>
                  <span>
                    {d.location || "Location not entered"} · {d.status}
                  </span>
                  <span>
                    {d.visible ? "Visible on publish" : "Draft / hidden"}
                    {d.featured ? " · Homepage" : ""}
                  </span>
                </div>
                <div className="aa-controls">
                  <Button disabled={busy} onClick={() => setSelected(d.id)}>
                    Edit
                  </Button>
                  <Button
                    disabled={busy || i === 0}
                    onClick={() =>
                      setRegional({ ...regional, developments: move(regional.developments, i, -1) })
                    }
                  >
                    <ArrowUp size={15} /> <span className="sr-only">Move up {d.title}</span>
                  </Button>
                  <Button
                    disabled={busy || i === regional.developments.length - 1}
                    onClick={() =>
                      setRegional({ ...regional, developments: move(regional.developments, i, 1) })
                    }
                  >
                    <ArrowDown size={15} /> <span className="sr-only">Move down {d.title}</span>
                  </Button>
                  <Button
                    disabled={busy || regional.developments.length >= 60}
                    onClick={() => {
                      const copy = { ...d, id: crypto.randomUUID(), visible: false };
                      setRegional({ ...regional, developments: [...regional.developments, copy] });
                      setSelected(copy.id);
                      setSearch("");
                    }}
                  >
                    <Copy size={15} /> <span className="sr-only">Duplicate {d.title}</span>
                  </Button>
                  <Button
                    disabled={busy}
                    onClick={() => {
                      if (
                        confirm("Delete this development? It will be removed when you publish.")
                      ) {
                        setRegional({
                          ...regional,
                          developments: regional.developments.filter((x) => x.id !== d.id),
                        });
                        if (selected === d.id) setSelected(null);
                      }
                    }}
                  >
                    <Trash2 size={15} /> <span className="sr-only">Delete {d.title}</span>
                  </Button>
                </div>
              </div>
            ))}
          {!regional.developments.length && (
            <p className="aa-muted">
              No developments yet. Add your first verified development to start displaying cards on
              the website.
            </p>
          )}
        </div>
        {current && (
          <fieldset key={current.id} className="aa-card aa-growth-form" disabled={busy}>
            <legend>{current.title || "New development"}</legend>
            <div className="aa-controls">
              <Toggle
                label="Visible on website"
                value={current.visible}
                onChange={(visible) => patch({ visible })}
              />
              <Toggle
                label="Feature on homepage"
                value={current.featured}
                onChange={(featured) => patch({ featured })}
              />
            </div>
            <div className="aa-grid">
              <Field
                label="Development name *"
                value={current.title}
                onChange={(title) => patch({ title })}
              />
              <Field
                label="Location *"
                value={current.location}
                onChange={(location) => patch({ location })}
              />
              <label className="aa-field">
                <span>Category</span>
                <select
                  value={current.category}
                  onChange={(e) => patch({ category: e.target.value })}
                >
                  {developmentCategories.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label className="aa-field">
                <span>Status</span>
                <select value={current.status} onChange={(e) => patch({ status: e.target.value })}>
                  {developmentStatuses.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <Field
                label="Verified distance (optional)"
                value={current.distance}
                onChange={(distance) => patch({ distance })}
              />
              <Field
                label="Reported completion / timeline (optional)"
                value={current.completion}
                onChange={(completion) => patch({ completion })}
              />
              <Field
                label="Short summary * (max. 300 characters)"
                value={current.summary}
                type="textarea"
                onChange={(summary) => patch({ summary })}
              />
              <Field
                label="Detailed description"
                value={current.description}
                type="textarea"
                onChange={(description) => patch({ description })}
              />
              <div className="aa-wide aa-growth-media">
                <MediaImageField
                  label="Development image"
                  value={current.image}
                  onChange={(image) => patch({ image })}
                  media={media}
                  folder="Regional Developments"
                />
              </div>
              <Field
                label="Image alt text"
                value={current.imageAlt}
                onChange={(imageAlt) => patch({ imageAlt })}
              />
              <Field
                label="Official / reference HTTPS URL *"
                value={current.source}
                onChange={(source) => patch({ source })}
              />
              <p className="aa-muted aa-wide">
                Use a reliable source. Enter a distance only if verified, with the reference
                location.
              </p>
            </div>
            <Button disabled={uploading || busy} onClick={() => setSelected(null)}>
              Done editing
            </Button>
          </fieldset>
        )}
        {error && (
          <p className="aa-error" role="status">
            {error}
          </p>
        )}
        <Actions save={save} busy={busy} />
      </Panel>
    </>
  );
}
export function HomeBlocks({
  source,
  refresh,
  mode = "faq",
}: {
  source: Cms;
  refresh: () => Promise<unknown>;
  mode?: "faq" | "growth" | "living" | "hidden";
}) {
  // FAQ and other homepage blocks share the existing, authorized homeBlocks CMS record.
  // Use a single editor state so saving either panel never overwrites the other.
  const e = useEditor(
    "homeBlocks",
    {
      ...source,
      homeBlocks: replaceHomeFaq(source.homeBlocks, getHomeFaq(source.homeBlocks)),
    },
    refresh,
  );
  const living = getLiving(e.value);
  const changeLiving = (fn: (v: Living) => Living) =>
    e.setValue((blocks) => editLiving(blocks, fn));
  const patchLiving = (patch: Partial<Living>) => changeLiving((v) => ({ ...v, ...patch }));
  const faq = getHomeFaq(e.value);
  const upcoming = getUpcomingSettings(e.value);
  const regional = getRegionalSettings(e.value);
  const setFaq = (next: HomeFaq) => e.setValue(replaceHomeFaq(e.value, next));
  const updateItem = (i: number, patch: Partial<HomeFaq["faqItems"][number]>) =>
    setFaq({
      ...faq,
      faqItems: faq.faqItems.map((item, n) => (n === i ? { ...item, ...patch } : item)),
    });
  const save = (publish: boolean) => {
    const error = publish
      ? validateHomeFaq(faq) || validateGrowth(upcoming, regional) || livingError(living)
      : "";
    if (error) {
      toast.error(error);
      return;
    }
    void e.save(publish);
  };
  return (
    <>
      <div className="aa-growth-group" hidden={mode !== "faq"}>
        <Panel
          title="Homepage FAQs"
          desc="Manage the questions shown on the homepage. Save draft keeps changes private; publishing saves FAQs, growth settings and extra homepage sections together."
        >
          <Toggle
            label="Show FAQ section"
            value={faq.visible}
            onChange={(visible) => setFaq({ ...faq, visible })}
          />
          <Field
            label="FAQ heading"
            value={faq.title}
            onChange={(title) => setFaq({ ...faq, title })}
          />
          <Field
            label="FAQ introduction"
            value={faq.text}
            type="textarea"
            onChange={(text) => setFaq({ ...faq, text })}
          />
          <div className="aa-list">
            {faq.faqItems.map((item, i) => (
              <div key={item.id} className="aa-card">
                <div className="aa-controls">
                  <Toggle
                    label="Visible"
                    value={item.visible}
                    onChange={(visible) => updateItem(i, { visible })}
                  />
                  <Button
                    disabled={i === 0}
                    onClick={() => setFaq({ ...faq, faqItems: move(faq.faqItems, i, -1) })}
                  >
                    <ArrowUp size={15} /> Move up
                  </Button>
                  <Button
                    disabled={i === faq.faqItems.length - 1}
                    onClick={() => setFaq({ ...faq, faqItems: move(faq.faqItems, i, 1) })}
                  >
                    <ArrowDown size={15} /> Move down
                  </Button>
                  <Button
                    disabled={faq.faqItems.length >= 60}
                    onClick={() =>
                      setFaq({
                        ...faq,
                        faqItems: [...faq.faqItems, { ...item, id: crypto.randomUUID() }],
                      })
                    }
                  >
                    <Copy size={15} /> Duplicate
                  </Button>
                  <Button
                    onClick={() => {
                      if (confirm("Delete this FAQ?"))
                        setFaq({ ...faq, faqItems: faq.faqItems.filter((_, n) => n !== i) });
                    }}
                  >
                    <Trash2 size={15} /> Delete
                  </Button>
                </div>
                <Field
                  label={"Question " + (i + 1)}
                  value={item.question}
                  onChange={(question) => updateItem(i, { question })}
                />
                <Field
                  label={"Answer " + (i + 1)}
                  value={item.answer}
                  type="textarea"
                  onChange={(answer) => updateItem(i, { answer })}
                />
              </div>
            ))}
          </div>
          {!faq.faqItems.length && (
            <p className="aa-muted">No FAQs. Add a question to show the section.</p>
          )}
          <Button
            disabled={faq.faqItems.length >= 60}
            onClick={() =>
              setFaq({
                ...faq,
                faqItems: [
                  ...faq.faqItems,
                  { id: crypto.randomUUID(), question: "", answer: "", visible: true },
                ],
              })
            }
          >
            <Plus size={15} /> Add FAQ
          </Button>
          {validateHomeFaq(faq) && <p className="aa-error">{validateHomeFaq(faq)}</p>}
          <Actions save={save} busy={e.busy} />
        </Panel>
        <Panel
          title="Additional homepage sections"
          desc="Publishing here saves the same homepage FAQ, growth settings and additional sections together."
        >
          <BlockEditor
            items={regularHomeBlocks(e.value)}
            set={(items) => e.setValue(replaceRegularHomeBlocks(e.value, items))}
            media={source.media}
          />
          <Actions save={save} busy={e.busy} />
        </Panel>
      </div>
      <div className="aa-growth-group" hidden={mode !== "living"}>
        <Panel
          title="The Art of Living"
          desc="Open a row to change its photo. Publishing also saves the homepage FAQ, growth settings and extra sections."
        >
          <Toggle
            label="Show The Art of Living"
            value={living.visible}
            onChange={(visible) => patchLiving({ visible })}
          />
          {source.homeHidden.includes("living") && (
            <p className="aa-error">
              This section is hidden in Section layout. Enable it there to show it on the homepage.
            </p>
          )}
          <details className="aa-compact-settings">
            <summary>
              Heading and footer text <ChevronDown size={16} />
            </summary>
            <div className="aa-grid">
              {(
                [
                  ["text", "Section label"],
                  ["title", "Heading"],
                  ["accent", "Italic heading"],
                  ["button", "Bottom line"],
                  ["signature", "Brand name"],
                ] as const
              ).map(([key, label]) => (
                <Field
                  key={key}
                  label={label}
                  value={living[key]}
                  onChange={(v) => patchLiving({ [key]: v })}
                />
              ))}
            </div>
          </details>
          <p className="aa-muted">
            One photo per title · Landscape 4:3 recommended. Hide unfinished rows before publishing.
          </p>
          {living.rows.map((row, i) => {
            const n = String(i + 1).padStart(2, "0");
            const update = (patch: Partial<LivingRow>) =>
              changeLiving((v) => ({
                ...v,
                rows: v.rows.map((r) => (r.id === row.id ? { ...r, ...patch } : r)),
              }));
            return (
              <details key={row.id} className="aa-living-card">
                <summary>
                  <span>{n}</span>
                  {safeImage(row.image) ? (
                    <img src={safeImage(row.image)} alt="" loading="lazy" />
                  ) : (
                    <span className="aa-living-empty">+ Photo</span>
                  )}
                  <strong>
                    {row.title || "Untitled row"}
                    <small>
                      {!row.visible ? "Hidden" : !row.image ? "Needs image" : "Visible"}
                    </small>
                  </strong>
                  <ChevronDown size={17} />
                </summary>
                <fieldset disabled={e.busy} className="aa-living-fields">
                  <div className="aa-grid">
                    <div className="aa-living-inputs">
                      <Toggle
                        label={"Show row " + n}
                        value={row.visible}
                        onChange={(visible) => update({ visible })}
                      />
                      <Field
                        label={"Title " + n}
                        value={row.title}
                        onChange={(title) => update({ title })}
                      />
                      <Field
                        label={"Image alt text " + n}
                        value={row.alt}
                        onChange={(alt) => update({ alt })}
                      />
                      <Field
                        label={"Optional link " + n}
                        value={row.link}
                        onChange={(link) => update({ link })}
                      />
                    </div>
                    <MediaImageField
                      label={"Row " + n + " image"}
                      value={row.image}
                      media={source.media}
                      folder="The Art of Living"
                      onChange={(image) =>
                        update({ image, ...(image !== row.image ? { alt: "" } : {}) })
                      }
                    />
                  </div>
                  <div className="aa-row">
                    <Button
                      disabled={i === 0}
                      onClick={() => patchLiving({ rows: move(living.rows, i, -1) })}
                    >
                      <ArrowUp size={15} /> Move up
                    </Button>
                    <Button
                      disabled={i === living.rows.length - 1}
                      onClick={() => patchLiving({ rows: move(living.rows, i, 1) })}
                    >
                      <ArrowDown size={15} /> Move down
                    </Button>
                    <Button
                      onClick={() =>
                        patchLiving({
                          rows: [
                            ...living.rows.slice(0, i + 1),
                            { ...row, id: crypto.randomUUID(), visible: false },
                            ...living.rows.slice(i + 1),
                          ],
                        })
                      }
                    >
                      <Copy size={15} /> Duplicate
                    </Button>
                    <Button
                      onClick={() => {
                        if (confirm("Remove this row? The photo stays in the media library."))
                          patchLiving({ rows: living.rows.filter((r) => r.id !== row.id) });
                      }}
                    >
                      <Trash2 size={15} /> Delete
                    </Button>
                  </div>
                </fieldset>
              </details>
            );
          })}
          <Button
            onClick={() =>
              patchLiving({
                rows: [
                  ...living.rows,
                  {
                    id: crypto.randomUUID(),
                    title: "",
                    link: "",
                    image: "",
                    alt: "",
                    visible: true,
                  },
                ],
              })
            }
          >
            <Plus size={15} /> Add row
          </Button>
          {livingError(living) && <p className="aa-error">{livingError(living)}</p>}
          <Actions save={save} busy={e.busy} />
        </Panel>
      </div>
      <div className="aa-growth-group" hidden={mode !== "growth"}>
        <GrowthEditor
          upcoming={upcoming}
          regional={regional}
          setUpcoming={(next) => e.setValue((blocks) => replaceGrowthBlock(blocks, next))}
          setRegional={(next) => e.setValue((blocks) => replaceGrowthBlock(blocks, next))}
          media={source.media}
          pageSlug={regionalPageSlug(source.pages.filter((p) => p.published))}
          save={save}
          busy={e.busy}
        />
      </div>
    </>
  );
}
function HomeBuilder({
  source,
  refresh,
  settings,
  startGrowth = false,
}: {
  source: Cms;
  refresh: () => Promise<unknown>;
  settings: ReactNode;
  startGrowth?: boolean;
}) {
  const tabs = [
    "Hero & media",
    "Page text",
    "Website photos",
    "Section layout",
    "FAQ & extra sections",
    "Growth & projects",
    "The Art of Living",
  ] as const;
  const [active, setActive] = useState<(typeof tabs)[number]>(startGrowth ? tabs[5] : tabs[0]);
  useEffect(() => {
    if (startGrowth) setActive("Growth & projects");
  }, [startGrowth]);
  return (
    <div className="aa-builder">
      <div className="aa-builder-tabs" role="group" aria-label="Homepage editor sections">
        {tabs.map((t) => (
          <button key={t} type="button" aria-pressed={active === t} onClick={() => setActive(t)}>
            {t}
          </button>
        ))}
      </div>
      <p className="aa-muted">
        Edit each group, preview its images and publish that group when ready. Switching groups
        keeps your unsaved edits.
      </p>
      <div className="aa-builder-group" hidden={active !== tabs[0]}>
        <HeroEditor source={source} refresh={refresh} />
        {settings}
      </div>
      <div className="aa-builder-group" hidden={active !== tabs[1]}>
        <CopyEditor source={source} refresh={refresh} page="index" />
      </div>
      <div className="aa-builder-group" hidden={active !== tabs[2]}>
        <PhotosEditor source={source} refresh={refresh} />
      </div>
      <div className="aa-builder-group" hidden={active !== tabs[3]}>
        <SectionOrder source={source} refresh={refresh} />
      </div>
      <HomeBlocks
        source={source}
        refresh={refresh}
        mode={
          active === tabs[4]
            ? "faq"
            : active === tabs[5]
              ? "growth"
              : active === tabs[6]
                ? "living"
                : "hidden"
        }
      />
    </div>
  );
}
function HeroEditor({ source, refresh }: { source: Cms; refresh: () => Promise<unknown> }) {
  const uploading = usePendingMediaUpload();
  const e = useEditor("hero", source, refresh);
  const v = e.value;
  const patch = (x: Partial<Cms["hero"]>) => e.setValue({ ...v, ...x });
  return (
    <Panel
      title="Hero content and media"
      desc="The original photo/video switch below remains authoritative. Slides play when photo mode is selected."
    >
      <div className="aa-grid">
        <AssetField
          label="Hero image"
          value={v.image}
          onChange={(x) => patch({ image: x })}
          media={source.media}
        />
        <Field label="Hero image alt text" value={v.imageAlt||""} onChange={imageAlt=>patch({imageAlt})}/>
        <AssetField
          label="Mobile image"
          value={v.mobile}
          onChange={(x) => patch({ mobile: x })}
          media={source.media}
        />
        {(
          [
            "headline",
            "accent",
            "eyebrow",
            "text",
            "button",
            "buttonUrl",
            "secondary",
            "secondaryUrl",
          ] as const
        ).map((k) => (
          <Field
            key={k}
            label={
              (
                {
                  headline: "Main headline",
                  accent: "Accent headline",
                  eyebrow: "Small heading",
                  text: "Description",
                  button: "Primary button label",
                  buttonUrl: "Primary button link",
                  secondary: "Secondary button label",
                  secondaryUrl: "Secondary button link",
                } as Record<string, string>
              )[k] || k
            }
            value={v[k]}
            onChange={(x) => patch({ [k]: x })}
          />
        ))}
        <div className="aa-wide aa-list">
          <h3 className="aa-editor-heading">Slideshow images</h3>
          <p className="aa-muted">
            In photo mode, slides take priority over the main hero image. Remove all slides to use a
            single image.
          </p>
          {v.slides.map((slide, i) => (
            <div key={i} className="aa-card">
              <MediaImageField
                label={"Slide " + (i + 1)}
                value={slide}
                media={source.media}
                onChange={(x) =>
                  e.setValue((prev) => ({
                    ...prev,
                    slides: prev.slides.map((old, j) => (j === i ? x : old)),
                  }))
                }
              />
              <Button
                disabled={uploading}
                onClick={() => patch({ slides: v.slides.filter((_, j) => j !== i) })}
              >
                Remove slide
              </Button>
            </div>
          ))}
          <Button onClick={() => patch({ slides: [...v.slides, ""] })}>Add slide</Button>
        </div>
        <Field
          label="Slide duration (seconds)"
          type="number"
          value={v.seconds}
          onChange={(x) => patch({ seconds: Number(x) })}
        />
        <Field
          label="Extra overlay opacity (0–1)"
          type="number"
          value={v.overlay}
          onChange={(x) => patch({ overlay: Number(x) })}
        />
      </div>
      <Actions {...e} />
    </Panel>
  );
}
export function PhotosEditor({ source, refresh, gallery = false }: { source: Cms; refresh: () => Promise<unknown>; gallery?: boolean }) {
  const e = useEditor("photos", source, refresh);
  const [preview, setPreview] = useState<"desktop" | "mobile">("desktop");
  const cover = galleryCover(e.value);
  const update = (key: string, val: string) => e.setValue(old => ({...old, [key]:val}));
  return (<>
    {gallery && <Panel title="Hero Background"
      desc="Gallery cover only. Save and publish together with Website photos, including any pending photo drafts.">
      <div className="aa-grid">
        {(["desktop","mobile"] as const).map(device => (
          <MediaImageField key={device} label={device === "desktop" ? "Desktop background image" : "Mobile background image"}
            value={e.value[coverKeys[device]] || ""} media={source.media} folder="Gallery cover"
            onChange={url => update(coverKeys[device],url)} />
        ))}
        <label className="aa-field">Image position
          <select value={cover.position} onChange={event => update(coverKeys.position,event.target.value)}>
            {positions.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
        <label className="aa-field">Background darkness ({cover.shade}%)
          <input type="range" min="0" max="90" step="5" value={cover.shade}
            onChange={event => update(coverKeys.shade,event.target.value)} />
        </label>
      </div>
      <p className="aa-muted">One image works on both screens. Clear both for the original green cover.</p>
      <div className="aa-actions">
        <Button onClick={() => setPreview(preview === "desktop" ? "mobile" : "desktop")}>
          {preview === "desktop" ? "Preview mobile" : "Preview desktop"}
        </Button>
        <Button onClick={() => e.setValue(resetCover)}>Restore green background</Button>
      </div>
      <div className="relative isolate overflow-hidden rounded-xl bg-primary" style={{
        maxWidth:preview === "mobile" ? 320 : "100%", margin:"1rem auto", minHeight:180,
        aspectRatio:preview === "mobile" ? "4/3" : "4/1", display:"grid", alignItems:"center"
      }}>
        <GalleryBackground photos={e.value} preview={preview}/>
        <div className="relative px-6 text-white">
          <span className="eyebrow text-gold">{source.copy["gallery.0"] || "Gallery"}</span>
          <div className="mt-3 font-serif text-3xl">{source.copy["gallery.1"] || "A closer look at"}{" "}
            <em className="text-gold">{source.copy["gallery.2"] || "Dharkot Ridge."}</em>
          </div>
        </div>
      </div>
      <Actions {...e}/>
    </Panel>}
    <Panel
      title="Existing website photographs"
      desc="Replace an existing concept visual wherever it is used, while preserving the layout."
    >
      <div className="aa-grid">
        {[
          { title: "Homepage · About Aarvana", prefix: "home-about", labels: ["Main image", "Small inset"] },
          { title: "About Us · Who We Are", prefix: "about-who", labels: ["Portrait image", "Wide landscape"] },
        ].map(({title, prefix, labels}) => (
          <div key={prefix} className="aa-wide">
            <h3>{title}</h3>
            <p className="aa-muted">Changes here apply only to this section. Clear a photo to use the shared image.</p>
            <div className="aa-grid">
              {[IMAGES.balconyDawn, IMAGES.gardenPath].map((image, i) => {
                const key = prefix + (i ? "-small" : "-main");
                return (
                  <div key={key} className="aa-card">
                    <AssetField label={labels[i]!} value={e.value[key] ?? e.value[image.src] ?? image.src}
                      media={source.media} onChange={(x) => e.setValue((old) => ({ ...old, [key]: x }))} />
                    <Button onClick={() => e.setValue((old) => {
                      const next = {...old};
                      delete next[key];
                      return next;
                    })}>Restore shared image</Button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <h3 className="aa-wide">Shared website photographs</h3>
        {Object.values(IMAGES).map((p) => (
          <AssetField
            key={p.src}
            label={p.title}
            value={e.value[p.src] ?? p.src}
            media={source.media}
            onChange={(x) => e.setValue({ ...e.value, [p.src]: x })}
          />
        ))}
      </div>
      <Actions {...e} />
    </Panel>
    </>
  );
}
function GalleryEditor({ source, refresh }: { source: Cms; refresh: () => Promise<unknown> }) {
  const e = useEditor("gallery", source, refresh);
  const patch = (i: number, v: Partial<GalleryItem>) =>
    e.setValue(e.value.map((x, j) => (i === j ? { ...x, ...v } : x)));
  return (
    <Panel title="Gallery management">
      <div className="aa-grid">
        {e.value.map((g, i) => (
          <div key={g.id} className="aa-card">
            <AssetField
              label="Image"
              value={g.src}
              onChange={(x) => patch(i, { src: x, srcSm: x })}
              media={source.media}
            />
            <Field label="Caption" value={g.title} onChange={(x) => patch(i, { title: x })} />
            <Field label="Alt text" value={g.alt} onChange={(x) => patch(i, { alt: x })} />
            <label className="aa-field">
              Category
              <select value={g.theme} onChange={(x) => patch(i, { theme: x.target.value })}>
                {GALLERY_THEMES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <Field
              label="Project slug"
              value={g.project}
              onChange={(x) => patch(i, { project: x })}
            />
            <Toggle label="Visible" value={g.visible} onChange={(x) => patch(i, { visible: x })} />
            <div className="aa-controls">
              <Button onClick={() => e.setValue(move(e.value, i, -1))}>
                <ArrowUp size={15} />
              </Button>
              <Button onClick={() => e.setValue(move(e.value, i, 1))}>
                <ArrowDown size={15} />
              </Button>
              <Button
                onClick={() => {
                  if (confirm("Remove gallery entry? Original asset is retained."))
                    e.setValue(e.value.filter((_, j) => i !== j));
                }}
              >
                <Trash2 size={15} />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <Button
        onClick={() =>
          e.setValue([
            ...e.value,
            {
              id: crypto.randomUUID(),
              src: "",
              srcSm: "",
              title: "",
              alt: "",
              theme: GALLERY_THEMES[0],
              project: "dharkot-ridge",
              visible: true,
            },
          ])
        }
      >
        <Plus size={15} /> Add image
      </Button>
      <Actions {...e} />
    </Panel>
  );
}
function MediaEditor({ source, refresh }: { source: Cms; refresh: () => Promise<unknown> }) {
  const [folder, setFolder] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  async function upload(files: FileList | null) {
    if (!files) return;
    setBusy(true);
    try {
      for (let i = 0; i < files.length; i++) {
        setProgress("Uploading " + (i + 1) + " of " + files.length);
        const item = await uploadMedia(files[i]!, folder);
        await registerMedia(item);
      }
      await refresh();
      toast.success("Uploaded to cloud library");
    } catch (e) {
      await refresh();
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }
  return (
    <Panel
      title="Cloud media library"
      desc="Uploads are public website assets. Do not upload confidential documents."
    >
      <div className="aa-grid">
        <Field label="Folder / category" value={folder} onChange={setFolder} />
        <Field label="Search files" value={search} onChange={setSearch} />
        <label className="aa-upload">
          <Upload size={24} />
          {busy ? progress : "Upload images, MP4 or PDF"}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf"
            disabled={busy}
            onChange={(e) => void upload(e.target.files)}
          />
        </label>
      </div>
      <div className="aa-grid">
        {source.media
          .filter((m) => (m.name + " " + m.folder).toLowerCase().includes(search.toLowerCase()))
          .map((m) => (
            <div key={m.id} className="aa-card">
              {m.type.startsWith("image") ? (
                <img className="aa-thumb" alt={m.name} src={m.url} />
              ) : (
                <FileText size={32} />
              )}
              <strong>{m.name}</strong>
              <p>
                {m.folder || "Unfiled"} · {Math.round(m.bytes / 1024)} KB
              </p>
              <div className="aa-controls">
                <Button
                  onClick={() => {
                    void navigator.clipboard.writeText(m.url).then(
                      () => toast.success("URL copied"),
                      () => toast.error("Could not copy URL"),
                    );
                  }}
                >
                  Copy URL
                </Button>
                <a href={m.url} target="_blank" rel="noreferrer">
                  Open
                </a>
                <Button
                  onClick={async () => {
                    if (!confirm("Delete this file? Referenced website assets cannot be deleted."))
                      return;
                    try {
                      const check = await db.rpc("aarvana_media_unreferenced", {
                        p_path: m.path,
                      });
                      ensure(check.error);
                      if (check.data !== true)
                        throw new Error(
                          "File is still referenced by a project, settings, or CMS content. Remove the reference first.",
                        );
                      const result = await db.storage.from("aarvana-media").remove([m.path]);
                      ensure(result.error);
                      if (!result.data?.length) throw new Error("Storage deletion not confirmed.");
                      await saveCms(
                        "media",
                        source.media.filter((x) => x.id !== m.id),
                        false,
                      );
                      await refresh();
                      toast.success("Unused asset removed.");
                    } catch (e) {
                      toast.error(String(e));
                    }
                  }}
                >
                  Delete unused file
                </Button>
              </div>
            </div>
          ))}
      </div>
    </Panel>
  );
}
export function PagesEditor({
  source,
  refresh,
  legal = false,
}: {
  source: Cms;
  refresh: () => Promise<unknown>;
  legal?: boolean;
}) {
  const e = useEditor("pages", source, refresh);
  const legalSlugs = [
    "privacy",
    "terms-and-conditions",
    "disclaimer",
    "cookie-policy",
    "project-disclosures",
  ];
  const [selected, setSelected] = useState<number | null>(null);
  const uploading = usePendingMediaUpload();
  const p = selected === null ? undefined : e.value[selected];
  const update = (patch: Partial<Page>) => {
    if (!p) return;
    e.setValue((pages) => pages.map((x, i) => (i === selected ? { ...x, ...patch } : x)));
  };
  const add = () => {
    const slug = legal
      ? (legalSlugs.find((x) => !e.value.some((p) => p.slug === x)) ??
        "legal-" + crypto.randomUUID().slice(0, 8))
      : "page-" + crypto.randomUUID().slice(0, 8);
    e.setValue([
      ...e.value,
      {
        slug,
        title: "",
        description: "",
        published: false,
        navigation: false,
        blocks: [],
        seoTitle: "",
        seoDescription: "",
      },
    ]);
    setSelected(e.value.length);
  };
  const valid =
    e.value.every(
      (x) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.slug) && (!x.published || x.title.trim()),
    ) && new Set(e.value.map((x) => x.slug)).size === e.value.length;
  return (
    <Panel
      title={legal ? "Legal pages" : "Custom pages"}
      desc="Create or edit pages here. Save draft keeps changes private; Publish changes applies the entire page list. Existing built-in routes stay unchanged. Journal records are managed separately under Blog Management; shared publishing also applies marked journal edits."
    >
      <div className="aa-controls">
        <select
          disabled={uploading}
          aria-label="Choose page"
          value={selected ?? ""}
          onChange={(x) => setSelected(x.target.value === "" ? null : Number(x.target.value))}
        >
          <option value="">Choose page</option>
          {e.value.map(
            (x, i) =>
              !isJournal(x) && (
                <option key={i} value={i}>
                  {x.title || x.slug || "Untitled page"} —{" "}
                  {x.published ? "Published on next publish" : "Unpublished"}
                </option>
              ),
          )}
        </select>
        <Button disabled={uploading} onClick={add}>
          <Plus size={15} /> Add page
        </Button>
      </div>
      {p && (
        <>
          <div className="aa-page-address">
            <span>
              Website address: <code>/pages/{p.slug || "your-page"}</code>
            </span>
            {p.published && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) && (
              <a href={"/pages/" + p.slug} target="_blank" rel="noreferrer">
                Open website page <ExternalLink size={13} />
              </a>
            )}
          </div>
          <div className="aa-grid">
            <Field label="Title" value={p.title} onChange={(x) => update({ title: x })} />
            <Field
              label="URL slug"
              value={p.slug}
              onChange={(x) => update({ slug: x.toLowerCase().replace(/\s+/g, "-") })}
            />
            <Field
              label="Description"
              type="textarea"
              value={p.description}
              onChange={(x) => update({ description: x })}
            />
            <div className="aa-wide">
              <strong>Automatic SEO suggestion</strong>
              <p>{pageSuggestion(p).title}</p><p>{pageSuggestion(p).description}</p>
              <Button onClick={()=>{const auto=pageSuggestion(p);update({seoTitle:p.seoTitle||auto.title,seoDescription:p.seoDescription||auto.description})}}>Fill empty SEO fields</Button>
            </div>
            <Field label="SEO title" value={p.seoTitle} onChange={(x) => update({ seoTitle: x })} />
            <Field
              label="SEO description"
              type="textarea"
              value={p.seoDescription}
              onChange={(x) => update({ seoDescription: x })}
            />
            <Toggle
              label="Published"
              value={p.published}
              onChange={(x) => update({ published: x })}
            />
            <Toggle
              label="Show in navigation"
              value={p.navigation}
              onChange={(x) => update({ navigation: x })}
            />
          </div>
          <h3 className="aa-editor-heading">Page content sections</h3>
          <BlockEditor
            key={selected}
            items={p.blocks}
            set={(x) => update({ blocks: x })}
            media={source.media}
          />
          <Button
            onClick={() => {
              if (confirm("Delete page?")) {
                e.setValue(e.value.filter((_, i) => i !== selected));
                setSelected(null);
              }
            }}
          >
            Delete page
          </Button>
        </>
      )}
      {!valid && (
        <p className="aa-error">Use unique lower-case slugs and title every published page.</p>
      )}
      <Actions
        save={(p) => {
          if (valid) void e.save(p);
          else toast.error("Check page slugs and titles");
        }}
        busy={e.busy}
      />
    </Panel>
  );
}
function localTime(v: string) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function isoTime(v: string) {
  return v ? new Date(v).toISOString() : "";
}
function PopupEditor({ source, refresh }: { source: Cms; refresh: () => Promise<unknown> }) {
  const e = useEditor("popups", source, refresh);
  const patch = (i: number, p: Partial<Popup>) =>
    e.setValue(e.value.map((x, j) => (i === j ? { ...x, ...p } : x)));
  return (
    <Panel title="Popup and promotions">
      {e.value.map((p, i) => (
        <div key={p.id} className="aa-card">
          <div className="aa-grid">
            <Field label="Title" value={p.title} onChange={(x) => patch(i, { title: x })} />
            <Field
              label="Message"
              type="textarea"
              value={p.text}
              onChange={(x) => patch(i, { text: x })}
            />
            <AssetField
              label="Banner"
              value={p.image}
              media={source.media}
              onChange={(x) => patch(i, { image: x })}
            />
            <Field label="Button" value={p.button} onChange={(x) => patch(i, { button: x })} />
            <Field label="Button URL" value={p.link} onChange={(x) => patch(i, { link: x })} />
            <Field
              label="Start (local time)"
              type="datetime-local"
              value={localTime(p.start)}
              onChange={(x) => patch(i, { start: isoTime(x) })}
            />
            <Field
              label="End (local time)"
              type="datetime-local"
              value={localTime(p.end)}
              onChange={(x) => patch(i, { end: isoTime(x) })}
            />
            <Field
              label="Delay (seconds)"
              type="number"
              value={p.delay}
              onChange={(x) => patch(i, { delay: Number(x) })}
            />
            <Field
              label="Target path (blank = everywhere)"
              value={p.page}
              onChange={(x) => patch(i, { page: x })}
            />
            <label className="aa-field">
              Frequency
              <select
                value={p.frequency}
                onChange={(x) => patch(i, { frequency: x.target.value as Popup["frequency"] })}
              >
                <option value="session">Once per session</option>
                <option value="always">On page visit</option>
              </select>
            </label>
            <Toggle label="Enabled" value={p.enabled} onChange={(x) => patch(i, { enabled: x })} />
            <Toggle
              label="Include enquiry form"
              value={p.enquiry}
              onChange={(x) => patch(i, { enquiry: x })}
            />
          </div>
          <Button onClick={() => e.setValue(e.value.filter((_, j) => j !== i))}>Remove</Button>
        </div>
      ))}
      <Button
        onClick={() =>
          e.setValue([
            ...e.value,
            {
              id: crypto.randomUUID(),
              title: "",
              text: "",
              image: "",
              button: "",
              link: "",
              enabled: false,
              start: "",
              end: "",
              delay: 3,
              page: "",
              frequency: "session",
              enquiry: false,
            },
          ])
        }
      >
        Add popup
      </Button>
      <Actions {...e} />
    </Panel>
  );
}
export function ProjectExtras({
  source,
  refresh,
  projects,
  upcomingOnly = false,
}: {
  source: Cms;
  refresh: () => Promise<unknown>;
  projects: { slug: string; name: string }[];
  upcomingOnly?: boolean;
}) {
  const e = useEditor("projects", source, refresh);
  const uploading = usePendingMediaUpload();
  const [fileBusy, setFileBusy] = useState(false);
  const [selection, setSlug] = useState(upcomingOnly ? "" : "dharkot-ridge");
  const allowed =
    (!upcomingOnly && selection === "dharkot-ridge") || projects.some((p) => p.slug === selection);
  const slug = allowed ? selection : upcomingOnly ? (projects[0]?.slug ?? "") : "dharkot-ridge";
  const v = { ...newProjectExtra(), ...e.value[slug] };
  const patch = (x: Partial<typeof v>) =>
    e.setValue((old) => ({ ...old, [slug]: { ...newProjectExtra(), ...old[slug], ...x } }));
  useEffect(() => {
    function select(event: Event) {
      const requested = (event as CustomEvent<string>).detail;
      if (!uploading && !fileBusy && !e.busy && projects.some((p) => p.slug === requested)) {
        setSlug(requested);
        document
          .getElementById("project-workspace")
          ?.scrollIntoView({ block: "start", behavior: "auto" });
      }
    }
    window.addEventListener("aarvana-project-workspace", select);
    return () => window.removeEventListener("aarvana-project-workspace", select);
  }, [projects, uploading, fileBusy, e.busy]);
  if (upcomingOnly && !slug) return null;
  return (
    <div id="project-workspace" className="aa-project-workspace-anchor">
      <Panel
        title="Project details workspace"
        desc="Manage the individual project page. Create a project in the original editor first, then select it here. Empty sections are not displayed on the website."
      >
        <label className="aa-field">
          Select project
          <select
            disabled={uploading || fileBusy || e.busy}
            value={slug}
            onChange={(x) => setSlug(x.target.value)}
          >
            {!upcomingOnly && (
              <option value="dharkot-ridge">{source.dharkot.name || "Dharkot Ridge"}</option>
            )}
            {projects.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        {slug === aureliaSlug && (
          <div className="aa-card">
            <strong>Aurelia · Forest Gold details</strong>
            <p className="aa-muted">
              Import the PDF in Edit project first. This replaces the overview, matching specifications,
              brochure, location, SEO and previously imported rows. Review before publishing.
              Separate manual rows are kept. Check for conflicting details and SEO overrides.
            </p>
            <Button disabled={e.busy || fileBusy || !aureliaAssets(source.media)} onClick={() => {
              const media = aureliaAssets(source.media);
              if (media) {
                patch(aureliaWorkspace(v, media));
                toast.success("Aurelia tabs filled. Review and save a draft or publish.");
              }
            }}>Fill Aurelia tabs &amp; SEO</Button>
          </div>
        )}
        <ProjectWorkspaceEditor
          projectName={slug === "dharkot-ridge" ? source.dharkot.name || "Dharkot Ridge" : projects.find(p => p.slug === slug)?.name || slug}
          key={slug}
          source={source}
          slug={slug}
          extra={v}
          patch={patch}
          busy={fileBusy || e.busy}
          onFileBusy={setFileBusy}
        />
        <details className="aa-compact-settings">
          <summary>
            SEO &amp; website placement <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <p className="aa-muted">Leave fields blank for automatic metadata from the project name, location and summary. Check SEO for manual overrides.</p>
          {slug==="dharkot-ridge"&&<Button onClick={()=>{
            const a=projectEntry({...source,projects:{}});
            patch({seoTitle:v.seoTitle||a.title,seoDescription:v.seoDescription||a.description});
          }}>Fill empty SEO fields</Button>}
          <div className="aa-grid">
            {(
              [
                ["seoTitle", "SEO title"],
                ["seoDescription", "SEO description"],
                ["disclaimer", "Project disclaimer"],
              ] as const
            ).map(([k, label]) => (
              <Field
                key={k}
                label={label}
                value={v[k]}
                type={k === "disclaimer" ? "textarea" : "text"}
                onChange={(x) => patch({ [k]: x })}
              />
            ))}
            {slug !== "dharkot-ridge" && (
              <label className="aa-field">
                <span>Homepage placement</span>
                <select
                  value={v.homePlacement ?? "upcoming"}
                  onChange={(e) =>
                    patch({
                      homePlacement: e.target.value === "featured" ? "featured" : "upcoming",
                    })
                  }
                >
                  <option value="upcoming">Upcoming Projects</option>
                  <option value="featured">Featured Projects</option>
                </select>
              </label>
            )}
            {(["featured", "menu", "enquiry"] as const).map((k) => (
              <Toggle
                key={k}
                label={
                  k === "featured"
                    ? "Show on homepage"
                    : k === "menu"
                      ? "Show in navigation"
                      : "Show in enquiry"
                }
                value={v[k]}
                onChange={(x) => patch({ [k]: x })}
              />
            ))}
          </div>
        </details>
        <details className="aa-compact-settings">
          <summary>
            Additional project sections (existing content){" "}
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <BlockEditor
            items={v.sections ?? []}
            set={(x) => patch({ sections: x })}
            media={source.media}
          />
        </details>
        <p className="aa-muted">
          Draft and publish use the existing shared Projects CMS record. Publishing includes all
          unsaved/saved draft project detail changes in this workspace, not the original project
          visibility switch.
        </p>
        <Actions save={e.save} busy={e.busy || fileBusy || uploading} />
      </Panel>
    </div>
  );
}
const statuses = [
  "New",
  "Contacted",
  "Follow-up",
  "Site Visit Scheduled",
  "Site Visit Completed",
  "Interested",
  "Closed",
];
type Enquiry = {
  id: string;
  name: string;
  mobile: string;
  email: string;
  project: string;
  message: string;
  preferred_date: string;
  preferred_time: string;
  source: string;
  status: string;
  notes: string;
  created_at: string;
};
function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Enquiries({ rows, refresh }: { rows: Enquiry[]; refresh: () => Promise<unknown> }) {
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const filtered = rows.filter(
    (r) =>
      (!filter || r.status === filter) &&
      (r.name + " " + r.mobile + " " + r.project).toLowerCase().includes(query.toLowerCase()),
  );
  async function save(id: string, p: Record<string, string>) {
    try {
      const r = await db.from("aarvana_enquiries").update(p).eq("id", id).select("id").single();
      ensure(r.error);
      await refresh();
      toast.success("Enquiry updated");
    } catch (e) {
      toast.error(String(e));
    }
  }
  const csv = (v: unknown) =>
    '"' +
    String(v ?? "")
      .replace(/^[=+\-@\t\r]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return (
    <Panel title="Enquiries">
      <div className="aa-controls">
        <Field label="Search" value={query} onChange={setQuery} />
        <select
          aria-label="Status filter"
          value={filter}
          onChange={(x) => setFilter(x.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <Button
          onClick={() =>
            download(
              "aarvana-enquiries.csv",
              [
                "Name,Phone,Email,Project,Message,Status,Created",
                ...filtered.map((r) =>
                  [r.name, r.mobile, r.email, r.project, r.message, r.status, r.created_at]
                    .map(csv)
                    .join(","),
                ),
              ].join("\n"),
              "text/csv",
            )
          }
        >
          Export CSV
        </Button>
      </div>
      {filtered.length === 0 && <p>No matching enquiries.</p>}
      {filtered.map((r) => (
        <div key={r.id} className="aa-card">
          <strong>
            {r.name} — {r.project}
          </strong>
          <p>
            {r.mobile} · {r.email} · {new Date(r.created_at).toLocaleString()}
          </p>
          <p>
            {r.message} · {r.preferred_date} {r.preferred_time}
          </p>
          <select value={r.status} onChange={(x) => void save(r.id, { status: x.target.value })}>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <Field
            label="Admin notes"
            type="textarea"
            value={notes[r.id] ?? r.notes}
            onChange={(x) => setNotes({ ...notes, [r.id]: x })}
          />
          <div className="aa-controls">
            <Button onClick={() => void save(r.id, { notes: notes[r.id] ?? r.notes })}>
              Save notes
            </Button>
            <a href={"tel:" + r.mobile}>Call</a>
            <a href={"https://wa.me/" + r.mobile} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            {r.email && <a href={"mailto:" + r.email}>Email</a>}
            <Button
              onClick={async () => {
                if (!confirm("Permanently delete this enquiry?")) return;
                try {
                  const x = await db
                    .from("aarvana_enquiries")
                    .delete()
                    .eq("id", r.id)
                    .select("id")
                    .single();
                  ensure(x.error);
                  await refresh();
                } catch (e) {
                  toast.error(String(e));
                }
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      ))}
    </Panel>
  );
}
function Account({ email }: { email: string }) {
  const [password, setPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const members = useQuery({
    queryKey: ["aarvana-admin-members"],
    queryFn: async () => {
      const r = await db.rpc("aarvana_admin_members");
      ensure(r.error);
      return r.data as { email: string; active: boolean }[];
    },
  });
  return (
    <Panel title="Account and security">
      <p>Signed in as {email}. Existing database admin role checks remain active.</p>
      <Field
        label="New password (at least 12 characters)"
        type="password"
        value={password}
        onChange={setPassword}
      />
      <Button
        onClick={async () => {
          if (password.length < 12) {
            toast.error("Choose 12 or more characters");
            return;
          }
          const r = await db.auth.updateUser({ password });
          if (r.error) toast.error(r.error.message);
          else {
            toast.success("Password changed");
            setPassword("");
          }
        }}
      >
        Change password
      </Button>
      <h3>Authorized administrators</h3>
      {members.isError ? (
        <p className="aa-muted">Membership management requires the CMS setup SQL.</p>
      ) : (
        members.data?.map((m) => (
          <p key={m.email}>
            {m.email} · {m.active ? "Active" : "Awaiting verified sign-in"}
          </p>
        ))
      )}
      <Field
        label="Authorize verified email address"
        value={newEmail}
        type="email"
        onChange={setNewEmail}
      />
      <Button
        onClick={async () => {
          if (
            !confirm(
              "Grant full administrator access to " +
                newEmail +
                "? Only authorize a trusted team member.",
            )
          )
            return;
          try {
            const r = await db.rpc("aarvana_allow_admin", {
              p_email: newEmail,
            });
            ensure(r.error);
            setNewEmail("");
            await members.refetch();
            toast.success("Email authorized. User must verify their account.");
          } catch (e) {
            toast.error(String(e));
          }
        }}
      >
        Authorize admin
      </Button>
      <p className="aa-muted">
        Existing access is preserved. Administrator removal is intentionally reserved for the
        Lovable owner to prevent lockouts.
      </p>
    </Panel>
  );
}
export function CmsDashboard({
  email,
  signOut,
  legacySettings,
  legacyProjects,
}: {
  email: string;
  signOut: () => void;
  legacySettings: ReactNode;
  legacyProjects: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>("Dashboard");
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (content.current) content.current.scrollTop = 0;
  }, [tab]);
  const [collapsed, setCollapsed] = useState(false);
  const client = useQueryClient();
  const cms = useQuery({
    queryKey: ["admin-cms"],
    queryFn: readAdminCms,
    refetchOnWindowFocus: false,
  });
  const project = useQuery({
    queryKey: ["cms-project-list"],
    queryFn: async () => {
      const r = await db.from("projects").select("slug,name,is_published");
      ensure(r.error);
      return r.data ?? [];
    },
  });
  const enquiry = useQuery({
    queryKey: ["cms-enquiries"],
    queryFn: async () => {
      const r = await db
        .from("aarvana_enquiries")
        .select("*")
        .order("created_at", { ascending: false });
      ensure(r.error);
      return r.data as Enquiry[];
    },
  });
  const activity = useQuery({
    queryKey: ["cms-activity"],
    queryFn: async () => {
      const r = await db
        .from("aarvana_activity")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      ensure(r.error);
      return r.data ?? [];
    },
  });
  const publicProjects = useQuery({ ...projectsQuery, enabled: tab === "Pages" || tab === "SEO" });
  const source = cms.data?.current ?? initialCms;
  const refresh = async () => {
    await Promise.all([
      cms.refetch(),
      client.invalidateQueries({ queryKey: cmsQuery.queryKey }),
      project.refetch(),
      activity.refetch(),
    ]);
  };
  const fields = (...keys: string[]) =>
    keys.map((key) => ({
      key,
      label: key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()),
    }));
  const editor = (
    k: keyof Cms,
    title: string,
    f: { key: string; label: string; type?: string }[],
  ) => <ObjectEditor k={k} source={source} refresh={refresh} fields={f} title={title} />;
  const boolean = (key: string, label: string) => ({
    key,
    label,
    type: "boolean",
  });
  const unavailable = cms.isError || cms.isPending;
  return (
    <div data-lenis-prevent="" className={"aa-shell" + (collapsed ? " aa-collapsed" : "")}>
      <aside className="aa-sidebar">
        <div className="aa-brand">
          <span>AARVANA</span>
          <small>ESTATES LLP · CMS</small>
        </div>
        <button
          className="aa-collapse"
          aria-label="Toggle sidebar"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>
        <nav>
          {entries.map(([t, Icon]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              aria-current={tab === t ? "page" : undefined}
              title={t}
              aria-label={t}
            >
              <Icon size={18} />
              <span>{t}</span>
            </button>
          ))}
        </nav>
        <button className="aa-signout" onClick={signOut} aria-label="Sign out">
          <LogOut size={17} />
          <span>Sign out</span>
        </button>
      </aside>
      <div className="aa-main">
        <header className="aa-top">
          <div>
            <span className="aa-kicker">Website administration</span>
            <h1>{tab}</h1>
          </div>
          <a href="/" target="_blank" rel="noreferrer">
            View website <ExternalLink size={15} />
          </a>
          <span className="aa-email">{email}</span>
          <div className="aa-mobile-nav">
            <select
              aria-label="Admin navigation"
              value={tab}
              onChange={(e) => setTab(e.target.value as Tab)}
            >
              {entries.map(([t]) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button type="button" className="aa-button" onClick={signOut}>
              <LogOut size={16} aria-hidden="true" /> Sign out
            </button>
          </div>
        </header>
        <div className="aa-content" ref={content} role="region" aria-label={tab} tabIndex={0}>
          {unavailable && (
            <div className="aa-warning">
              {cms.isPending
                ? "Loading cloud CMS…"
                : "New CMS database is not available. Run the provided setup SQL in Lovable. Existing settings and projects remain accessible."}
              {cms.isError && <Button onClick={() => void cms.refetch()}>Retry</Button>}
            </div>
          )}
          {tab === "Dashboard" && (
            <>
              <div className="aa-stats">
                {[
                  ["Projects", project.data ? project.data.length + 1 : "—"],
                  [
                    "Published",
                    project.data
                      ? project.data.filter((p) => p.is_published).length +
                        Number(source.dharkot.visible)
                      : "—",
                  ],
                  ["Enquiries", enquiry.data?.length ?? "—"],
                  ["New enquiries", enquiry.data?.filter((r) => r.status === "New").length ?? "—"],
                  ["Gallery", cms.data ? source.gallery.filter((g) => g.visible).length : "—"],
                  ["Media", cms.data ? source.media.length : "—"],
                ].map(([label, n]) => (
                  <div className="aa-stat" key={label}>
                    <span>{label}</span>
                    <strong>{n}</strong>
                  </div>
                ))}
              </div>
              <Panel title="Quick actions">
                <div className="aa-controls">
                  {(["Projects", "Media Library", "Homepage Builder", "Enquiries"] as Tab[]).map(
                    (t) => (
                      <Button onClick={() => setTab(t)} key={t}>
                        {t}
                      </Button>
                    ),
                  )}
                </div>
              </Panel>
              <Panel title="Recent CMS activity">
                {activity.data?.slice(0, 8).map((a) => (
                  <p key={a.id}>
                    {a.action} · {a.module} · {new Date(a.created_at).toLocaleString()}
                  </p>
                ))}
                {!activity.data?.length && <p>No activity available.</p>}
              </Panel>
            </>
          )}
          {(tab === "Homepage Builder" || tab === "Regional Developments") &&
            (unavailable ? (
              legacySettings
            ) : (
              <HomeBuilder
                source={source}
                refresh={refresh}
                settings={legacySettings}
                startGrowth={tab === "Regional Developments"}
              />
            ))}
          {tab === "Upcoming Projects" && (
            <>
              {legacyProjects}
              {!unavailable && (
                <ProjectExtras
                  source={source}
                  refresh={refresh}
                  projects={project.data ?? []}
                  upcomingOnly
                />
              )}
            </>
          )}
          {tab === "Projects" && (
            <>
              {legacyProjects}
              {!unavailable && (
                <>
                  {editor("dharkot", "Dharkot Ridge settings", [
                    ...fields("name"),
                    boolean("visible", "Published"),
                    boolean("featured", "Featured"),
                    boolean("menu", "Show in navigation"),
                    boolean("enquiry", "Show in enquiry"),
                  ])}
                  <SectionOrder source={source} refresh={refresh} project />
                  <CopyEditor source={source} refresh={refresh} page="projects.dharkot-ridge" />
                  <ProjectExtras source={source} refresh={refresh} projects={project.data ?? []} />
                </>
              )}
            </>
          )}
          {!unavailable && (
            <>
              {tab === "Blog Management" && <JournalManager source={source} refresh={refresh} />}
              {tab === "Pages" && (
                <>
                  <PagesEditor source={source} refresh={refresh} />
                  <CopyEditor source={source} refresh={refresh} page="built-in" published={cms.data?.published} upcoming={publicProjects.data ?? []} />
                </>
              )}
              {tab === "Gallery" && (
                <>
                  <PhotosEditor gallery source={source} refresh={refresh} />
                  <GalleryEditor source={source} refresh={refresh} />
                  <CopyEditor source={source} refresh={refresh} page="gallery" />
                </>
              )}
              {tab === "Media Library" && (
                <>
                  <MediaEditor source={source} refresh={refresh} />
                  <PhotosEditor source={source} refresh={refresh} />
                </>
              )}
              {tab === "Header & Navigation" && (
                <>
                  <LinksEditor
                    k="navigation"
                    source={source}
                    refresh={refresh}
                    title="Navigation"
                  />
                  {editor("header", "Header settings", [
                    ...fields("button", "url"),
                    boolean("sticky", "Sticky header"),
                    boolean("hideThemeToggle", "Hide light/dark theme toggle on desktop and mobile"),
                  ])}
                </>
              )}
              {tab === "Footer" && (
                <>
                  <LinksEditor
                    k="footerLinks"
                    source={source}
                    refresh={refresh}
                    title="Footer links"
                  />
                  {editor("footer", "Footer content", [
                    ...fields("description", "copyright"),
                    boolean("showProjects", "Show projects"),
                    boolean("showContact", "Show contact"),
                  ])}
                </>
              )}
              {tab === "Enquiries" &&
                (enquiry.isError ? (
                  <p className="aa-error">Could not load enquiries.</p>
                ) : (
                  <Enquiries rows={enquiry.data ?? []} refresh={enquiry.refetch} />
                ))}
              {tab === "Popups" && <PopupEditor source={source} refresh={refresh} />}
              {tab === "WhatsApp" &&
                editor("whatsapp", "Floating WhatsApp", [
                  boolean("enabled", "Enable widget"),
                  ...fields("number", "message", "position", "color"),
                  { key: "tooltip", label: "Tooltip text (leave blank to hide)" },
                  boolean("alwaysShowTooltip", "Always show tooltip beside the WhatsApp button"),
                  ...fields("page"),
                ])}
              {tab === "Social Media" && (
                <LinksEditor k="social" source={source} refresh={refresh} title="Social links" />
              )}
              {tab === "Contact Information" &&
                editor(
                  "contact",
                  "Contact details",
                  fields("phone", "whatsapp", "email", "region", "address", "hours", "map"),
                )}
              {tab === "SEO" && (publicProjects.isPending ? <p>Loading published projects…</p> :
                publicProjects.isError ? <Button onClick={()=>void publicProjects.refetch()}>Retry SEO catalogue</Button> :
                <SeoDashboard source={source} published={cms.data?.published ?? source} refresh={refresh} projects={publicProjects.data}/>)}
              {tab === "Legal Pages" && (
                <>
                  <p>Manage the privacy policy at /pages/privacy.</p>
                  <PagesEditor source={source} refresh={refresh} legal />
                </>
              )}
              {tab === "Brand" && <BrandEditor source={source} refresh={refresh} />}
              {tab === "Settings" &&
                editor("settings", "General settings", [
                  ...fields("announcement"),
                  boolean("maintenance", "Maintenance notice"),
                ])}
              {tab === "Activity Log" && (
                <Panel title="CMS activity">
                  {activity.data?.map((a) => (
                    <div className="aa-row" key={a.id}>
                      <strong>{a.module}</strong>
                      <span>{a.action}</span>
                      <span>{new Date(a.created_at).toLocaleString()}</span>
                    </div>
                  ))}
                </Panel>
              )}
              {tab === "Backup & Export" && (
                <Panel
                  title="Export CMS configuration"
                  desc="Downloads current CMS drafts and settings. This is not a full database or storage backup."
                >
                  <Button
                    onClick={() =>
                      download(
                        "aarvana-cms-config.json",
                        JSON.stringify(source, null, 2),
                        "application/json",
                      )
                    }
                  >
                    Export JSON
                  </Button>
                </Panel>
              )}
            </>
          )}
          {tab === "Admin & Security" && <Account email={email} />}
        </div>
      </div>
    </div>
  );
}
