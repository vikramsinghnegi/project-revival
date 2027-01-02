import { BrochureImport } from "./BrochureImport";
import { AureliaImport } from "./AureliaImport";
import { aureliaSlug } from "@/lib/aurelia";
import { projectSuggestion } from "@/lib/seo";
import { MediaImageField } from "./MediaImageField";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ExternalLink, EyeOff, Pencil, Plus, Trash2, Copy, ArrowUp, ArrowDown } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { btn } from "@/components/site/styles";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import {
  buildProjectRow,
  formatDetailLines,
  toDetails,
  type ProjectForm,
  type ProjectFormErrors,
} from "@/lib/projects";
import { projectsQuery } from "@/lib/projects.functions";
import { cn } from "@/lib/utils";
import { readAdminCms } from "@/lib/cms-admin";

type ProjectRow = Tables<"projects">;

const ADMIN_KEY = ["admin-projects"] as const;

const EMPTY: ProjectForm = {
  name: "",
  location: "",
  statusLabel: "Details to be announced",
  summary: "",
  description: "",
  detailsText: "",
  highlightsText: "",
  imageUrl: "",
  isPublished: false,
};

function toForm(row: ProjectRow): ProjectForm {
  return {
    name: row.name,
    location: row.location,
    statusLabel: row.status_label,
    summary: row.summary,
    description: row.description,
    detailsText: formatDetailLines(toDetails(row.details)),
    highlightsText: row.highlights.join("\n"),
    imageUrl: row.image_url ?? "",
    isPublished: row.is_published,
  };
}

const fieldCls = "mt-2 rounded-sm bg-background text-base";
const labelCls = "eyebrow text-muted-foreground";

function Help({
  id,
  error,
  children,
}: {
  id: string;
  error: string | undefined;
  children: string;
}) {
  return (
    <p id={id} className={cn("mt-2 text-xs", error ? "text-destructive" : "text-muted-foreground")}>
      {error ?? children}
    </p>
  );
}

function ProjectEditor({
  row,
  nextOrder,
  onDone,
}: {
  row: ProjectRow | null;
  nextOrder: number;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const media = useQuery({ queryKey: ["admin-cms"], queryFn: readAdminCms, retry: false });
  const [form, setForm] = useState<ProjectForm>(row ? toForm(row) : EMPTY);
  const [errors, setErrors] = useState<ProjectFormErrors>({});
  const [uploading, setUploading] = useState(false);

  function set<K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      const { [key]: _removed, ...rest } = e;
      return rest;
    });
  }

  const save = useMutation({
    mutationFn: async (input: ProjectForm) => {
      const built = buildProjectRow(input);
      if (!built.ok) throw new Error("invalid");
      // The page address is set once, from the first name, so links people saved keep working.
      const { slug, ...fields } = built.row;
      const result = row
        ? await supabase
            .from("projects")
            .update({ ...fields, updated_at: new Date().toISOString() })
            .eq("id", row.id)
            .select("id")
            .maybeSingle()
        : await supabase
            .from("projects")
            .insert({ ...fields, slug, sort_order: nextOrder })
            .select("id")
            .maybeSingle();
      if (result.error) throw result.error;
      if (!result.data) throw new Error("Not allowed");
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_KEY }),
        queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: ["cms-project-list"] }),
        queryClient.invalidateQueries({ queryKey: ["aarvana-cms"] }),
      ]);
      toast.success(row ? "Project updated." : "Project added to the website.");
      onDone();
    },
    onError: (error) => {
      const code =
        typeof error === "object" && "code" in error
          ? (error as { code?: string }).code
          : undefined;
      if (code === "23505") {
        setErrors({ name: "A project with this name already exists" });
        return;
      }
      toast.error("Could not save the project. Please try again.");
    },
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (uploading) return;
    const built = buildProjectRow(form);
    if (!built.ok) {
      setErrors(built.errors);
      toast.error("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    save.mutate(form);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-8 border-t border-border pt-8">
      <h3 className="text-2xl">{row ? `Edit ${row.name}` : "New project"}</h3>

      <BrochureImport key={row?.slug ?? "new"} slug={row?.slug ?? ""} name={form.name}
        busy={uploading || save.isPending} setBusy={setUploading} form={form}
        fill={(fields) => { setForm(old => ({ ...old, ...fields })); setErrors({}); }} />
      {row?.slug === aureliaSlug && (
        <details><summary>Original Aurelia preset (8-page Forest Gold edition)</summary>
        <AureliaImport
          busy={uploading || save.isPending}
          setBusy={setUploading}
          fill={(update) => { setForm(update); setErrors({}); }}
        />
        </details>
      )}
      <fieldset disabled={uploading} className="min-w-0">
      <div className="mt-6 grid gap-x-6 gap-y-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="p-name" className={labelCls}>
            Project name *
          </Label>
          <Input
            id="p-name"
            value={form.name}
            maxLength={80}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby="p-name-help"
            className={cn(fieldCls, "h-12")}
          />
          <Help id="p-name-help" error={errors.name}>
            Use "Name – Place" to show the place on its own line.
          </Help>
        </div>
        <div>
          <Label htmlFor="p-location" className={labelCls}>
            Location *
          </Label>
          <Input
            id="p-location"
            value={form.location}
            maxLength={80}
            onChange={(e) => set("location", e.target.value)}
            aria-invalid={Boolean(errors.location)}
            aria-describedby="p-location-help"
            className={cn(fieldCls, "h-12")}
          />
          <Help id="p-location-help" error={errors.location}>
            For example: Thanno, Dehradun.
          </Help>
        </div>
        <div>
          <Label htmlFor="p-status" className={labelCls}>
            Status label
          </Label>
          <Input
            id="p-status"
            value={form.statusLabel}
            maxLength={60}
            onChange={(e) => set("statusLabel", e.target.value)}
            aria-invalid={Boolean(errors.statusLabel)}
            aria-describedby="p-status-help"
            className={cn(fieldCls, "h-12")}
          />
          <Help id="p-status-help" error={errors.statusLabel}>
            For example: Coming soon, or Details to be announced.
          </Help>
        </div>
        <div>
          <MediaImageField
            label="Project image (optional)"
            value={form.imageUrl}
            onChange={(x) => set("imageUrl", x)}
            media={media.data?.current.media ?? []}
            folder="Projects"
            onBusy={setUploading}
          />
          <Help id="p-image-help" error={errors.imageUrl}>
            Image labels can be managed under Brand → Image disclosure settings.
          </Help>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="p-summary" className={labelCls}>
            Short summary
          </Label>
          <Input
            id="p-summary"
            value={form.summary}
            maxLength={200}
            onChange={(e) => set("summary", e.target.value)}
            aria-invalid={Boolean(errors.summary)}
            aria-describedby="p-summary-help"
            className={cn(fieldCls, "h-12")}
          />
          <Help id="p-summary-help" error={errors.summary}>
            One line shown on the home page card and at the top of the project page.
          </Help>
        </div>
        <div className="sm:col-span-2">
          {form.name.trim()&&<div className="mb-4 rounded-lg border p-3 text-sm">
            <strong>Automatic SEO suggestion</strong>
            <p>{projectSuggestion(form.name,form.location,form.summary||form.description).title}</p>
            <p>{projectSuggestion(form.name,form.location,form.summary||form.description).description}</p>
            <p>Existing manual SEO settings take priority.</p>
          </div>}
          <Label htmlFor="p-description" className={labelCls}>
            Description
          </Label>
          <Textarea
            id="p-description"
            rows={5}
            value={form.description}
            maxLength={3000}
            onChange={(e) => set("description", e.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby="p-description-help"
            className={fieldCls}
          />
          <Help id="p-description-help" error={errors.description}>
            Leave an empty line between paragraphs.
          </Help>
        </div>
        <div>
          <Label htmlFor="p-details" className={labelCls}>
            Details
          </Label>
          <Textarea
            id="p-details"
            rows={7}
            value={form.detailsText}
            onChange={(e) => set("detailsText", e.target.value)}
            placeholder={"Configuration: 3 BHK villas\nPricing: On enquiry"}
            aria-invalid={Boolean(errors.detailsText)}
            aria-describedby="p-details-help"
            className={fieldCls}
          />
          <Help id="p-details-help" error={errors.detailsText}>
            One per line, written as "Label: value".
          </Help>
        </div>
        <div>
          <Label htmlFor="p-highlights" className={labelCls}>
            Highlights
          </Label>
          <Textarea
            id="p-highlights"
            rows={7}
            value={form.highlightsText}
            onChange={(e) => set("highlightsText", e.target.value)}
            placeholder={"Private garden\nGated entrance"}
            aria-invalid={Boolean(errors.highlightsText)}
            aria-describedby="p-highlights-help"
            className={fieldCls}
          />
          <Help id="p-highlights-help" error={errors.highlightsText}>
            One per line. Leave empty if nothing is confirmed yet.
          </Help>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <Switch
          id="p-published"
          checked={form.isPublished}
          onCheckedChange={(v) => set("isPublished", v)}
        />
        <Label htmlFor="p-published" className="text-sm font-normal text-foreground">
          Show this project on the website
        </Label>
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <button type="submit" disabled={save.isPending || uploading} className={btn.primary}>
          {save.isPending ? "Saving…" : row ? "Save project" : "Add project"}
        </button>
        <button type="button" onClick={onDone} className={btn.outline}>
          Cancel
        </button>
      </div>
      </fieldset>
    </form>
  );
}

/** Admin section: add, edit, hide and delete upcoming projects. */
export function ProjectsManager() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ProjectRow | "new" | null>(null);
  const [deleting, setDeleting] = useState<ProjectRow | null>(null);

  const list = useQuery({
    queryKey: ADMIN_KEY,
    queryFn: async () => {
      const rows: ProjectRow[] = [];
      for (let start=0;;start+=100) {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true })
        .order("slug", { ascending: true })
        .range(start,start+99);
      if (error) throw error;
      rows.push(...data);
      if(data.length<100)return rows;
      }
    },
  });

  const remove = useMutation({
    mutationFn: async (row: ProjectRow) => {
      const { data, error } = await supabase
        .from("projects")
        .delete()
        .eq("id", row.id)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Not allowed");
    },
    onSuccess: async () => {
      setDeleting(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_KEY }),
        queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: ["cms-project-list"] }),
        queryClient.invalidateQueries({ queryKey: ["aarvana-cms"] }),
      ]);
      toast.success("Project deleted.");
    },
    onError: () => toast.error("Could not delete the project. Please try again."),
  });

  const rows = list.data ?? [];
  const nextOrder = rows.reduce((max, r) => Math.max(max, r.sort_order), 0) + 1;
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ADMIN_KEY }),
      queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey }),
      queryClient.invalidateQueries({ queryKey: ["cms-project-list"] }),
      queryClient.invalidateQueries({ queryKey: ["aarvana-cms"] }),
    ]);
  };
  async function duplicate(row: ProjectRow) {
    setBusy(true);
    try {
      const { id, created_at, updated_at, ...copy } = row;
      const slug = row.slug.slice(0, 65) + "-copy-" + crypto.randomUUID().slice(0, 6);
      const r = await supabase
        .from("projects")
        .insert({
          ...copy,
          slug,
          name: row.name.slice(0, 70) + " (copy)",
          is_published: false,
          sort_order: nextOrder,
        })
        .select("id")
        .single();
      if (r.error) throw r.error;
      await refresh();
      toast.success("Draft copy created");
    } catch {
      toast.error("Could not duplicate project");
    } finally {
      setBusy(false);
    }
  }
  async function reorder(row: ProjectRow, delta: number) {
    const i = rows.findIndex((r) => r.id === row.id);
    const next = i + delta;
    if (next < 0 || next >= rows.length) return;
    const sorted = [...rows];
    [sorted[i], sorted[next]] = [sorted[next]!, sorted[i]!];
    setBusy(true);
    try {
      const { db } = await import("@/lib/cms-admin");
      const r = await db.rpc("aarvana_reorder_projects", { p_ids: sorted.map((r) => r.id) });
      if (r.error) throw r.error;
      await refresh();
      toast.success("Project order saved");
    } catch {
      toast.error("Could not reorder. Check CMS SQL setup.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 bg-card p-7 shadow-soft md:p-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-3xl">Upcoming projects</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Add future projects and fill in their details as they are confirmed. They appear in the
            Projects menu, on the Upcoming Projects homepage section and in the enquiry form when
            published. Choose homepage placement in Villa details. Dharkot Ridge has its
            own page and is not listed here.
          </p>
        </div>
        {editing === null ? (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className={`${btn.primary} shrink-0 px-5 py-3`}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add a project
          </button>
        ) : null}
      </div>

      {editing !== null ? (
        <ProjectEditor
          key={editing === "new" ? "new" : editing.id}
          row={editing === "new" ? null : editing}
          nextOrder={nextOrder}
          onDone={() => setEditing(null)}
        />
      ) : list.isPending ? (
        <p className="mt-8 text-muted-foreground">Loading projects…</p>
      ) : list.isError ? (
        <p role="alert" className="mt-8 text-destructive">
          Could not load the projects. Please reload the page.
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-8 border-t border-border pt-8 text-muted-foreground">
          No upcoming projects yet.
        </p>
      ) : (
        <ul className="mt-8 border-t border-border">
          {rows.map((row) => (
            <li
              key={row.id}
              className="aa-project-manager-row grid gap-4 border-b border-border py-5"
            >
              <div className="min-w-0">
                <p className="break-words font-serif text-2xl text-primary">{row.name}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{row.location}</span>
                  {row.is_published ? (
                    <Link
                      to="/projects/$slug"
                      params={{ slug: row.slug }}
                      className="inline-flex items-center gap-1 text-primary underline underline-offset-4"
                    >
                      View page
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-secondary px-2 py-0.5 font-semibold uppercase tracking-[0.14em]">
                      <EyeOff className="size-3" aria-hidden="true" />
                      Hidden
                    </span>
                  )}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void duplicate(row)}
                  aria-label={"Duplicate " + row.name}
                  className={`${btn.outline} px-3 py-2`}
                >
                  <Copy size={15} />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void reorder(row, -1)}
                  aria-label={"Move up " + row.name}
                  className={`${btn.outline} px-3 py-2`}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void reorder(row, 1)}
                  aria-label={"Move down " + row.name}
                  className={`${btn.outline} px-3 py-2`}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(row)}
                  aria-label={`Edit ${row.name}`}
                  className={`${btn.outline} px-4 py-2.5`}
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  className={`${btn.outline} px-4 py-2.5`}
                  onClick={() => {
                    if (!document.getElementById("project-workspace")) {
                      toast.error(
                        "Project details workspace is unavailable. Check the CMS connection.",
                      );
                      return;
                    }
                    window.dispatchEvent(
                      new CustomEvent("aarvana-project-workspace", { detail: row.slug }),
                    );
                  }}
                >
                  Villa details
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(row)}
                  aria-label={`Delete ${row.name}`}
                  className="eyebrow inline-flex cursor-pointer items-center gap-2 border border-destructive/50 px-4 py-2.5 text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog
        open={deleting !== null}
        onOpenChange={(open) => (open ? undefined : setDeleting(null))}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Its page and details are removed from the website. This cannot be undone. To keep the
              details, edit the project and switch off "Show this project on the website" instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep project</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (deleting) remove.mutate(deleting);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {remove.isPending ? "Deleting…" : "Delete project"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
