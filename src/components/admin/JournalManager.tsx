import { pageSuggestion } from "@/lib/seo";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Plus, Trash2, Pencil, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { readAdminCms, saveCms } from "@/lib/cms-admin";
import type { Cms, Page, Block } from "@/lib/cms";
import {
  isJournal,
  journalArticles,
  journalBlock,
  journalError,
  journalSettings,
  journalSlug,
  journalUrl,
  journalWords,
  newJournalArticle,
  type JournalMetadata,
} from "@/lib/journal";
import { starterJournal } from "@/lib/journal-starters";
import { MediaImageField, usePendingMediaUpload } from "./MediaImageField";

const blank = (value: string | undefined) => value ?? "";
function Field({
  label,
  value,
  change,
  multiline = false,
  type = "text",
}: {
  label: string;
  value: string;
  change: (s: string) => void;
  multiline?: boolean;
  type?: string;
}) {
  return (
    <label className="aa-field">
      <span>{label}</span>
      {multiline ? (
        <textarea rows={4} value={value} onChange={(e) => change(e.target.value)} />
      ) : (
        <input type={type} value={value} onChange={(e) => change(e.target.value)} />
      )}
    </label>
  );
}
function Btn({
  children,
  click,
  label,
  disabled = false,
  primary = false,
}: {
  children: React.ReactNode;
  click: () => void;
  label?: string;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      className={"aa-button" + (primary ? " aa-primary" : "")}
      disabled={disabled}
      aria-label={label}
      onClick={click}
    >
      {children}
    </button>
  );
}
function initial(pages: Page[]) {
  const records = pages.filter(isJournal);
  if (records.some((p) => p.journal?.kind === "settings")) return records;
  const starter = starterJournal(),
    seen = new Set(pages.map((p) => p.slug));
  // Older/partial records are preserved; seed only on first use.
  if (records.length)
    return [
      ...starter.filter((p) => p.journal?.kind === "settings" && !seen.has(p.slug)),
      ...records,
    ];
  return starter.map((p) => {
    let slug = p.slug;
    while (seen.has(slug)) slug += "-journal";
    seen.add(slug);
    return { ...p, slug };
  });
}
export function JournalManager({
  source,
  refresh,
}: {
  source: Cms;
  refresh: () => Promise<unknown>;
}) {
  const [records, setRecords] = useState(() => initial(source.pages));
  const [selected, setSelected] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [categoryName, setCategoryName] = useState("");
  const [busy, setBusy] = useState(false);
  const uploading = usePendingMediaUpload(),
    locked = busy || uploading;
  const snapshot = JSON.stringify(source.pages.filter(isJournal));
  useEffect(() => {
    setRecords(initial(source.pages));
    setSelected(null);
  }, [snapshot]);
  const settings = journalSettings(records);
  const settingsIndex = records.findIndex((p) => p.journal?.kind === "settings");
  const changeSettings = (data: Partial<JournalMetadata>) =>
    setRecords((old) =>
      old.map((p, i) => (i === settingsIndex ? { ...p, journal: { ...p.journal!, ...data } } : p)),
    );
  const articles = records
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.journal?.kind === "article");
  const categories = [
    ...new Set([
      ...(settings.categories ?? []),
      ...articles.map(({ p }) => p.journal?.category ?? "").filter(Boolean),
    ]),
  ];
  const filtered = articles.filter(
    ({ p }) =>
      (!category || p.journal?.category === category) &&
      (!q || [p.title, p.slug, p.description].join(" ").toLowerCase().includes(q.toLowerCase())),
  );
  const matches = filtered.filter(({ p }) => !status || (status === "published") === p.published);
  const total = articles.filter(({ p }) => p.published).length;
  const visible = filtered.filter(({ p }) => p.published).length;
  const scope = (category || "All categories") + (q ? " · Search results" : "");
  const summary = scope + ": " + visible + "/" + filtered.length + " visible";
  const overall = "All articles: " + total + "/" + articles.length + " visible";
  const maxPage = Math.max(1, Math.ceil(matches.length / 12)),
    shownPage = Math.min(page, maxPage),
    shown = matches.slice((shownPage - 1) * 12, shownPage * 12);
  const p = selected === null ? undefined : records[selected];
  const patch = (data: Partial<Page>) =>
    setRecords((old) => old.map((p, i) => (i === selected ? { ...p, ...data } : p)));
  const meta = (data: Partial<JournalMetadata>) =>
    p && patch({ journal: { ...p.journal!, ...data } });
  const unique = (name: string) => {
    let base = journalSlug(name) || "article",
      slug = base,
      n = 2;
    const used = new Set(
      [...source.pages.filter((p) => !isJournal(p)), ...records].map((p) => p.slug),
    );
    while (used.has(slug)) slug = base + "-" + n++;
    return slug;
  };
  const scrollEditor = () =>
    requestAnimationFrame(() =>
      document
        .getElementById("journal-editor")
        ?.scrollIntoView?.({ block: "start", behavior: "auto" }),
    );
  const add = () => {
    setSelected(records.length);
    scrollEditor();
    setRecords((old) => [
      ...old,
      newJournalArticle(unique("new-article"), categories[0] || "Villa Living"),
    ]);
  };
  const duplicate = (i: number) => {
    const article = records[i];
    if (!article) return;
    setSelected(records.length);
    scrollEditor();
    setRecords((old) => [
      ...old,
      {
        ...article,
        slug: unique(article.slug + "-copy"),
        title: article.title + " (copy)",
        published: false,
        journal: { ...article.journal!, date: "", featured: false },
        blocks: article.blocks.map((b) => ({ ...b, id: crypto.randomUUID() })),
      },
    ]);
  };
  const remove = (i: number) => {
    if (!confirm("Delete this article? The live page is removed on publication.")) return;
    setRecords((old) => old.filter((_, index) => index !== i));
    setSelected(null);
  };
  const setPublication = (indices: number[], publish: boolean) =>
    setRecords((old) =>
      old.map((p, i) =>
        indices.includes(i) && p.journal?.kind === "article" ? { ...p, published: publish } : p,
      ),
    );
  async function save(publish: boolean) {
    if (locked) return;
    if (
      publish &&
      !confirm(
        [
          "Apply website visibility?",
          ...(category || q ? [summary] : []),
          overall,
          "Unchecked articles will be hidden. All pending changes to the shared custom and legal pages are included.",
        ].join("\n"),
      )
    )
      return;
    setBusy(true);
    try {
      const latest = await readAdminCms();
      if (JSON.stringify(latest.current.pages.filter(isJournal)) !== snapshot)
        throw new Error("Journal changed in another session. Reload admin before saving.");
      const today = new Date().toISOString().slice(0, 10);
      const journal = records.map((p) =>
        p.journal?.kind === "article" && p.published && publish && !p.journal.date
          ? { ...p, journal: { ...p.journal, date: today } }
          : p,
      );
      const combined = [...latest.current.pages.filter((p) => !isJournal(p)), ...journal];
      const error = journalError(combined);
      if (error) throw new Error(error);
      await saveCms("pages", combined, publish);
      await refresh();
      toast.success(publish ? "Published. " + overall : "Journal draft saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save journal");
    } finally {
      setBusy(false);
    }
  }
  function blockChange(index: number, data: Partial<Block>) {
    if (p) patch({ blocks: p.blocks.map((b, i) => (i === index ? { ...b, ...data } : b)) });
  }
  function move(index: number, delta: number) {
    if (!p) return;
    const next = index + delta;
    if (next < 0 || next >= p.blocks.length) return;
    const blocks = [...p.blocks];
    [blocks[index], blocks[next]] = [blocks[next]!, blocks[index]!];
    patch({ blocks });
  }
  return (
    <div className="aa-card aa-journal-admin">
      <div className="aa-journal-admin-heading">
        <div>
          <h2 className="aa-editor-heading">Blog Management</h2>
          <p className="aa-muted">
            Tick an article to show it, or untick to hide it. Click Publish changes to update the
            website.
          </p>
        </div>
        <Btn click={add} primary disabled={locked}>
          <Plus size={16} /> Add article
        </Btn>
      </div>
      <fieldset disabled={locked} className="aa-journal-admin-main">
        <div className="aa-journal-stat-grid">
          {[
            ["Total articles", articles.length],
            ["Visible after publish", total],
            ["Hidden / drafts", articles.length - total],
            ["Categories", categories.length],
          ].map(([name, count]) => (
            <div key={name}>
              <span>{name}</span>
              <strong>{count}</strong>
            </div>
          ))}
        </div>
        <details className="aa-compact-settings">
          <summary>Journal cover, footer &amp; categories</summary>
          <div className="aa-grid">
            <Field
              label="Cover heading"
              value={blank(settings.heading)}
              change={(heading) => changeSettings({ heading })}
            />
            <Field
              label="Cover introduction"
              value={blank(settings.introduction)}
              change={(introduction) => changeSettings({ introduction })}
            />
            <label className="aa-toggle">
              <input
                type="checkbox"
                checked={settings.footer !== false}
                onChange={(e) => changeSettings({ footer: e.target.checked })}
              />{" "}
              Show Journal in footer
            </label>
            <div className="aa-wide aa-journal-category-editor">
              <strong>Manage categories</strong>
              <div className="aa-controls">
                <input
                  aria-label="New category"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="New category"
                />
                <Btn
                  click={() => {
                    const name = categoryName.trim();
                    if (name && !categories.includes(name)) {
                      changeSettings({ categories: [...categories, name] });
                      setCategoryName("");
                    }
                  }}
                >
                  Add category
                </Btn>
              </div>
              {categories.map((c) => (
                <div className="aa-journal-category-row" key={c}>
                  <span>{c}</span>
                  <Btn
                    label={"Rename " + c}
                    click={() => {
                      const name = prompt("Rename category", c)?.trim();
                      if (!name || name === c || categories.includes(name)) return;
                      setRecords((old) =>
                        old.map((p) =>
                          p.journal?.kind === "settings"
                            ? {
                                ...p,
                                journal: {
                                  ...p.journal,
                                  categories: categories.map((x) => (x === c ? name : x)),
                                },
                              }
                            : p.journal?.category === c
                              ? { ...p, journal: { ...p.journal, category: name } }
                              : p,
                        ),
                      );
                    }}
                  >
                    <Pencil size={14} />
                  </Btn>
                  <Btn
                    label={"Delete category " + c}
                    disabled={articles.some(({ p }) => p.journal?.category === c)}
                    click={() => changeSettings({ categories: categories.filter((x) => x !== c) })}
                  >
                    <Trash2 size={14} />
                  </Btn>
                </div>
              ))}
            </div>
          </div>
        </details>
        <div className="aa-journal-admin-filters">
          <Field
            label="Search articles"
            value={q}
            change={(x) => {
              setQ(x);
              setPage(1);
            }}
          />
          <label className="aa-field">
            Category
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="aa-field">
            Status
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All articles</option>
              <option value="published">Visible after publish</option>
              <option value="draft">Hidden / draft</option>
            </select>
          </label>
        </div>
        <div className="aa-journal-visibility">
          <div aria-live="polite">
            <strong>{summary}</strong>
            {(category || q) && <span>{overall}</span>}
          </div>
          <div className="aa-controls aa-journal-bulk">
            <Btn
              disabled={!matches.some(({ p }) => !p.published)}
              click={() =>
                setPublication(
                  matches.map((x) => x.i),
                  true,
                )
              }
            >
              Show all results ({matches.length})
            </Btn>
            {matches.length > shown.length && (
              <Btn
                disabled={!shown.some(({ p }) => !p.published)}
                click={() =>
                  setPublication(
                    shown.map((x) => x.i),
                    true,
                  )
                }
              >
                Show this page
              </Btn>
            )}
            <Btn
              disabled={!matches.some(({ p }) => p.published)}
              click={() =>
                setPublication(
                  matches.map((x) => x.i),
                  false,
                )
              }
            >
              Hide all results ({matches.length})
            </Btn>
            {matches.length > shown.length && (
              <Btn
                disabled={!shown.some(({ p }) => p.published)}
                click={() =>
                  setPublication(
                    shown.map((x) => x.i),
                    false,
                  )
                }
              >
                Hide this page
              </Btn>
            )}
            <Btn primary disabled={locked} click={() => void save(true)}>
              Publish visibility changes
            </Btn>
          </div>
        </div>
        <div className="aa-journal-admin-list">
          {shown.map(({ p, i }) => (
            <div className="aa-journal-admin-row" key={i}>
              <input
                type="checkbox"
                aria-label={"Show on website: " + p.title}
                checked={p.published}
                onChange={(e) => setPublication([i], e.target.checked)}
              />
              <div>
                <strong>{p.title || "Untitled article"}</strong>
                <p className="aa-muted">
                  {p.journal?.category} ·{" "}
                  {p.published ? "Visible after publish" : "Hidden after publish"} ·{" "}
                  {journalWords(p)} words
                </p>
              </div>
              <div className="aa-controls">
                <Btn
                  click={() => {
                    setSelected(i);
                    scrollEditor();
                  }}
                  label={"Edit " + p.title}
                >
                  <Pencil size={15} /> Edit
                </Btn>
                <Btn click={() => duplicate(i)} label={"Duplicate " + p.title}>
                  <Copy size={15} />
                </Btn>
                <Btn click={() => remove(i)} label={"Delete " + p.title}>
                  <Trash2 size={15} />
                </Btn>
              </div>
            </div>
          ))}
        </div>
        {!shown.length && <p className="aa-muted">No matching articles.</p>}
        <div className="aa-journal-admin-pages">
          <Btn click={() => setPage(shownPage - 1)} disabled={shownPage === 1}>
            Previous
          </Btn>
          <span>
            Page {shownPage} of {maxPage} · {matches.length} results
          </span>
          <Btn click={() => setPage(shownPage + 1)} disabled={shownPage === maxPage}>
            Next
          </Btn>
        </div>
        {p && p.journal?.kind === "article" && (
          <section className="aa-card aa-journal-editor" id="journal-editor">
            <div className="aa-journal-admin-heading">
              <h3 className="aa-editor-heading">Edit article</h3>
              <Btn click={() => setSelected(null)}>Close editor</Btn>
            </div>
            <div className="aa-grid">
              <Field label="Article title" value={p.title} change={(title) => patch({ title })} />
              <Field
                label="URL slug"
                value={p.slug}
                change={(slug) => patch({ slug: slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-") })}
              />
              <div className="aa-wide aa-controls">
                <code>{journalUrl(p.slug)}</code>
                <Btn click={() => patch({ slug: unique(p.title) })}>Generate slug from title</Btn>
                {p.published && (
                  <a href={journalUrl(p.slug)} target="_blank" rel="noreferrer">
                    Open live article <ExternalLink size={13} />
                  </a>
                )}
              </div>
              <label className="aa-field">
                Category
                <select
                  value={p.journal.category || ""}
                  onChange={(e) => meta({ category: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <Field
                label="Author"
                value={blank(p.journal.author)}
                change={(author) => meta({ author })}
              />
              <Field
                label="Publication date (blank = set on publish)"
                value={blank(p.journal.date)}
                type="date"
                change={(date) => meta({ date })}
              />
              <div className="aa-wide">
                <Field
                  label="Short summary"
                  value={p.description}
                  change={(description) => patch({ description })}
                  multiline
                />
              </div>
              <div className="aa-wide">
                <MediaImageField
                  label="Cover image"
                  value={blank(p.journal.image)}
                  onChange={(image) => meta({ image })}
                  media={source.media}
                  folder="Journal"
                />
              </div>
              <div className="aa-wide">
                <Field
                  label="Cover image alt text"
                  value={blank(p.journal.imageAlt)}
                  change={(imageAlt) => meta({ imageAlt })}
                />
              </div>
              <label className="aa-toggle">
                <input
                  type="checkbox"
                  checked={p.published}
                  onChange={(e) => patch({ published: e.target.checked })}
                />{" "}
                Show on website
              </label>
              <label className="aa-toggle">
                <input
                  type="checkbox"
                  checked={!!p.journal.featured}
                  onChange={(e) => meta({ featured: e.target.checked })}
                />{" "}
                Featured article
              </label>
            </div>
            <h3 className="aa-editor-heading">
              Article content <span className="aa-muted">· {journalWords(p)} words</span>
            </h3>
            <p className="aa-muted">
              Edit the headings and text below. Leave a blank line between paragraphs. Add, move,
              hide or delete sections.
            </p>
            <div className="aa-journal-section-list">
              {p.blocks.map((b, i) => (
                <div className="aa-card" key={b.id}>
                  <div className="aa-journal-admin-heading">
                    <label className="aa-toggle">
                      <input
                        type="checkbox"
                        checked={b.visible}
                        onChange={(e) => blockChange(i, { visible: e.target.checked })}
                      />{" "}
                      Visible section
                    </label>
                    <div className="aa-controls">
                      <Btn label="Move section up" click={() => move(i, -1)} disabled={i === 0}>
                        <ArrowUp size={15} />
                      </Btn>
                      <Btn
                        label="Move section down"
                        click={() => move(i, 1)}
                        disabled={i === p.blocks.length - 1}
                      >
                        <ArrowDown size={15} />
                      </Btn>
                      <Btn
                        label="Delete section"
                        click={() => patch({ blocks: p.blocks.filter((_, j) => i !== j) })}
                      >
                        <Trash2 size={15} />
                      </Btn>
                    </div>
                  </div>
                  <Field
                    label="Section heading"
                    value={b.title}
                    change={(title) => blockChange(i, { title })}
                  />
                  <Field
                    label="Section text"
                    value={b.text}
                    change={(text) => blockChange(i, { text })}
                    multiline
                  />
                  {b.image&&<Field label="Section image alt text" value={b.imageAlt||""} change={imageAlt=>blockChange(i,{imageAlt})}/>}
                  <MediaImageField
                    label="Optional section image"
                    value={b.image}
                    onChange={(image) => blockChange(i, { image })}
                    media={source.media}
                    folder="Journal"
                  />
                </div>
              ))}
            </div>
            <Btn click={() => patch({ blocks: [...p.blocks, journalBlock(crypto.randomUUID())] })}>
              <Plus size={15} /> Add content section
            </Btn>
            <details className="aa-compact-settings">
              <summary>Search engine optimisation</summary>
              <p>Automatic SEO suggestion</p>
              <p>{pageSuggestion(p).title}</p><p>{pageSuggestion(p).description}</p>
              <Btn click={()=>{const a=pageSuggestion(p);patch({seoTitle:p.seoTitle||a.title,seoDescription:p.seoDescription||a.description})}}>Fill empty SEO fields</Btn>
              <Field
                label="SEO title"
                value={p.seoTitle}
                change={(seoTitle) => patch({ seoTitle })}
              />
              <Field
                label="Meta description"
                value={p.seoDescription}
                change={(seoDescription) => patch({ seoDescription })}
                multiline
              />
              <p className="aa-muted">
                Title: {p.seoTitle.length} characters · Description: {p.seoDescription.length}{" "}
                characters. Use natural, specific descriptions; search indexing is not guaranteed.
              </p>
            </details>
            <details className="aa-compact-settings">
              <summary>Official references and further reading</summary>
              {(p.journal.sources ?? []).map((s, i) => (
                <div className="aa-grid" key={i}>
                  <Field
                    label="Reference label"
                    value={s.label}
                    change={(label) =>
                      meta({
                        sources: p.journal!.sources!.map((x, j) => (i === j ? { ...x, label } : x)),
                      })
                    }
                  />
                  <Field
                    label="Reference HTTPS URL"
                    value={s.url}
                    change={(url) =>
                      meta({
                        sources: p.journal!.sources!.map((x, j) => (i === j ? { ...x, url } : x)),
                      })
                    }
                  />
                  <Btn
                    click={() => meta({ sources: p.journal!.sources!.filter((_, j) => i !== j) })}
                  >
                    Remove reference
                  </Btn>
                </div>
              ))}
              <Btn
                click={() =>
                  meta({ sources: [...(p.journal!.sources ?? []), { label: "", url: "" }] })
                }
              >
                Add reference
              </Btn>
            </details>
          </section>
        )}
      </fieldset>
      <div className="aa-journal-save">
        <div>
          <p className="aa-muted">
            Save draft keeps edits private. Publish changes applies all ticks and unticks across
            categories, including pending custom and legal page changes.
          </p>
          {uploading && <p>Wait for image upload to finish.</p>}
        </div>
        <div className="aa-controls">
          <Btn click={() => void save(false)} disabled={locked}>
            Save draft
          </Btn>
          <Btn click={() => void save(true)} primary disabled={locked}>
            Publish changes
          </Btn>
        </div>
      </div>
    </div>
  );
}
