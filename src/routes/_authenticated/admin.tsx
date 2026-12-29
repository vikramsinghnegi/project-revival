import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, Film, Image as ImageIcon, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { CmsDashboard } from "@/components/admin/CmsDashboard";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { Eyebrow } from "@/components/site/Section";
import { btn } from "@/components/site/styles";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { videoUrlSchema, type HeroMode } from "@/lib/hero";
import { IMAGES } from "@/lib/images";
import { siteSettingsQuery } from "@/lib/site-settings.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Aarvana Estates" },
      { name: "description", content: "Manage the Aarvana Estates website." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin — Aarvana Estates" },
      { property: "og:description", content: "Manage the Aarvana Estates website." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const role = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (error) throw error;
      return data === true;
    },
  });

  const settings = useQuery({
    queryKey: ["admin-site-settings"],
    enabled: role.data === true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("hero_mode, hero_video_url")
        .single();
      if (error) throw error;
      return data;
    },
  });

  const [mode, setMode] = useState<HeroMode>("photo");
  const [videoUrl, setVideoUrl] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    if (!settings.data) return;
    setMode(settings.data.hero_mode === "video" ? "video" : "photo");
    setVideoUrl(settings.data.hero_video_url ?? "");
  }, [settings.data]);

  const save = useMutation({
    mutationFn: async (input: { mode: HeroMode; url: string | null }) => {
      const { data, error } = await supabase
        .from("site_settings")
        .update({
          hero_mode: input.mode,
          hero_video_url: input.url,
          updated_at: new Date().toISOString(),
        })
        .eq("id", true)
        .select("hero_mode")
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Not allowed");
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-site-settings"] }),
        queryClient.invalidateQueries({ queryKey: siteSettingsQuery.queryKey }),
      ]);
      toast.success("Saved. The home page now uses your choice.");
    },
    onError: () => toast.error("Could not save. Please try again."),
  });

  function onSave() {
    const trimmed = videoUrl.trim();
    let url: string | null = null;
    if (trimmed) {
      const parsed = videoUrlSchema.safeParse(trimmed);
      if (!parsed.success) {
        setUrlError(parsed.error.issues[0]?.message ?? "Enter a valid link");
        return;
      }
      url = parsed.data;
    }
    if (mode === "video" && !url) {
      setUrlError("Add a video link to use the looping video.");
      return;
    }
    setUrlError(null);
    save.mutate({ mode, url });
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  const options = [
    {
      value: "photo" as const,
      icon: ImageIcon,
      title: "Photo",
      text: "The still sunrise view of the villas.",
    },
    {
      value: "video" as const,
      icon: Film,
      title: "Looping video",
      text: "A silent video that plays on repeat behind the heading.",
    },
  ];

  return (
    <section className={role.data === true ? "" : "min-h-[75svh] bg-secondary py-14 md:py-20"}>
      <div className={role.data === true ? "" : "container-site max-w-4xl"}>
        {role.data !== true && (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <Eyebrow>Admin panel</Eyebrow>
              <h1 className="mt-6 text-4xl sm:text-5xl">Website settings</h1>
              <p className="mt-3 truncate text-sm text-muted-foreground">
                Signed in as {user.email ?? "your account"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className={`${btn.outline} shrink-0 px-5 py-3`}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        )}

        {role.isPending ? (
          <p className="mt-12 text-muted-foreground">Checking access…</p>
        ) : role.isError ? (
          <p role="alert" className="mt-12 text-destructive">
            Could not check your access. Please reload the page.
          </p>
        ) : !role.data ? (
          <div className="mt-12 bg-card p-8 shadow-soft md:p-10">
            <h2 className="text-3xl">This account does not have admin access.</h2>
            <p className="mt-4 text-muted-foreground">
              Sign out and sign in with the email address that was given admin access.
            </p>
            <Link to="/" className={`${btn.primary} mt-8`}>
              Back to the website
            </Link>
          </div>
        ) : (
          <CmsDashboard
            email={user.email ?? ""}
            signOut={() => void signOut()}
            legacyProjects={<ProjectsManager />}
            legacySettings={
              settings.isPending ? (
                <p className="mt-12 text-muted-foreground">Loading settings…</p>
              ) : settings.isError ? (
                <p role="alert" className="mt-12 text-destructive">
                  Could not load the settings. Please reload the page.
                </p>
              ) : (
                <div className="mt-12 bg-card p-7 shadow-soft md:p-10">
                  <h2 className="text-3xl">Home page opening</h2>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Choose what visitors see first on the home page.
                  </p>

                  <div
                    role="radiogroup"
                    aria-label="Home page opening"
                    className="mt-8 grid gap-4 sm:grid-cols-2"
                  >
                    {options.map((o) => {
                      const selected = mode === o.value;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setMode(o.value)}
                          className={cn(
                            "relative cursor-pointer border p-6 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                            selected
                              ? "border-primary bg-secondary"
                              : "border-border hover:border-primary",
                          )}
                        >
                          {selected ? (
                            <span className="absolute right-4 top-4 inline-flex size-6 items-center justify-center bg-primary text-primary-foreground">
                              <Check className="size-3.5" aria-hidden="true" />
                            </span>
                          ) : null}
                          <o.icon
                            className="size-6 text-gold-ink"
                            strokeWidth={1.25}
                            aria-hidden="true"
                          />
                          <span className="mt-5 block font-serif text-2xl text-primary">
                            {o.title}
                          </span>
                          <span className="mt-2 block text-sm text-muted-foreground">{o.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-8">
                    <Label htmlFor="video-url" className="eyebrow text-muted-foreground">
                      Video link (MP4)
                    </Label>
                    <Input
                      id="video-url"
                      type="url"
                      inputMode="url"
                      placeholder="https://…/video.mp4"
                      value={videoUrl}
                      maxLength={500}
                      onChange={(e) => {
                        setVideoUrl(e.target.value);
                        setUrlError(null);
                      }}
                      aria-invalid={Boolean(urlError)}
                      aria-describedby="video-url-help"
                      className="mt-2 h-12 rounded-sm bg-background text-base"
                    />
                    <p
                      id="video-url-help"
                      className={cn(
                        "mt-2 text-xs",
                        urlError ? "text-destructive" : "text-muted-foreground",
                      )}
                    >
                      {urlError ??
                        "Needed for the looping video. The photo always shows first while the video loads."}
                    </p>
                  </div>

                  <div className="mt-8 grid gap-6 border-t border-border pt-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <div className="flex min-w-0 items-center gap-4">
                      <img
                        src={IMAGES.villasSunrise.srcSm}
                        alt=""
                        width={960}
                        height={540}
                        className="h-16 w-28 shrink-0 object-cover"
                      />
                      <p className="min-w-0 text-sm text-muted-foreground">
                        Currently live:{" "}
                        <span className="font-semibold text-primary">
                          {settings.data.hero_mode === "video" ? "Looping video" : "Photo"}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onSave}
                      disabled={save.isPending}
                      className={btn.primary}
                    >
                      {save.isPending ? "Saving…" : "Save changes"}
                    </button>
                  </div>
                </div>
              )
            }
          />
        )}
      </div>
    </section>
  );
}
