import { ThemeToggle } from "./ThemeToggle";
import { SiteNavLink } from "./SiteNavLink";
import { isJournal } from "@/lib/journal";
import { getRegionalSettings, regionalPageSlug, visibleDevelopments } from "@/lib/home-growth";
import { useCms, usePhoto } from "@/hooks/use-cms";
import { safeImage, safeLink } from "@/lib/cms";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { menuEntries, overflowLinks } from "@/lib/header-menu";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { EMBLEM_URL, IMAGES } from "@/lib/images";
import { useProjects } from "@/hooks/use-projects";
import { DHARKOT_RIDGE } from "@/lib/site";

import { btn } from "./styles";
import { ProgressiveImage } from "./ProgressiveImage";
import { BrandLogo, logoHeight } from "./BrandLogo";

export function contactLast<T extends { url: string }>(items: T[]) {
  const isContact = (item: T) => /^\/contact\/?(?:[?#]|$)/i.test(item.url);
  return [...items.filter(item => !isContact(item)), ...items.filter(isContact)];
}

export function TalkLabel({ label }: { label: string }) {
  const text = !label?.trim() || /^(?:let[’'‘]?s talk|enquir(?:e|y)(?: now)?)$/i.test(label.trim()) ? "Enquire Now" : label;
  return (
    <>
      <span className="aarvana-talk-window">
        <span>{text}</span>
        <span aria-hidden="true">{text}</span>
      </span>
      {/* Compact header action */}
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16.0037 9.41421L7.39712 18.0208L5.98291 16.6066L14.5895 8H7.00373V6H18.0037V17H16.0037V9.41421Z" />
      </svg>
    </>
  );
}

const navLink =
  "eyebrow relative py-2 text-foreground/80 transition-colors hover:text-primary after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 data-[status=active]:text-primary data-[status=active]:after:scale-x-100";

const dropdownMeta = "text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground";

const mobileLink =
  "group flex items-center justify-between gap-4 border-b border-border py-3.5 font-serif text-2xl text-primary transition-colors hover:text-gold-ink data-[status=active]:text-gold-ink";

const mobileArrow = (
  <ArrowRight
    className="size-5 shrink-0 text-gold-ink transition-transform group-hover:translate-x-1"
    aria-hidden="true"
  />
);

export function Brand({ onClick }: { onClick?: () => void }) {
  const c = useCms().brand;
  return (
    <Link
      to="/"
      {...(onClick ? { onClick } : {})}
      className="aarvana-header-brand flex min-w-0 items-center gap-2 sm:gap-3"
      aria-label="Aarvana Estates — home"
    >
      <BrandLogo
        src={safeImage(c.emblem) || EMBLEM_URL}
        fallback={EMBLEM_URL}
        alt={c.headerFullLogo ? c.name : ""}
        height={logoHeight(c.headerLogoHeight, 48, 28, 60)}
        maxWidth={c.headerFullLogo ? 220 : 100}
      />
      {!c.headerFullLogo && (
        <span className="flex min-w-0 flex-col leading-none">
          <span className="truncate font-serif text-xl font-semibold tracking-[0.12em] sm:text-2xl text-primary md:text-[1.7rem]">
            {c.wordmark}
          </span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.42em] text-gold-ink">
            Estates LLP
          </span>
        </span>
      )}
    </Link>
  );
}

export function Header() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const cms = useCms();
  const picture = usePhoto()(IMAGES.villasSunrise);
  const upcoming = useProjects().filter((p) => cms.projects[p.slug]?.menu !== false);
  const regional = getRegionalSettings(cms.homeBlocks);
  const regionalPath = "/pages/" + regionalPageSlug(cms.pages);
  const hasRegional = visibleDevelopments(regional).length > 0;
  const links = contactLast(menuEntries([
    ...cms.navigation.filter(l => l.url !== regionalPath || hasRegional),
    ...(regional.navigation &&
    hasRegional &&
    !cms.navigation.some((l) => l.enabled && l.url === regionalPath)
      ? [
          {
            label: "Growth & Connectivity",
            url: regionalPath,
            enabled: true,
          },
        ]
      : []),
    ...cms.pages
      .filter((p) => !isJournal(p) && p.published && p.navigation)
      .map((p) => ({ label: p.title, url: "/pages/" + p.slug, enabled: true })),
  ], safeLink));
  const [dropdown, setDropdown] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const signature = JSON.stringify(links.map(l => [l.url, l.label]));
  useLayoutEffect(() => {
    const row = nav.current, samples = measure.current;
    if (!row || !samples) return;
    const update = () => {
      if (!row.clientWidth) return;
      const cells = Array.from(samples.children);
      const more = cells.pop()?.getBoundingClientRect().width ?? 0;
      const next = overflowLinks(
        cells.map(el => el.getAttribute("data-url") || ""),
        cells.map(el => el.getBoundingClientRect().width),
        row.clientWidth - 2, parseFloat(getComputedStyle(row).columnGap) || 0, more,
      );
      setHidden(old => old.length === next.length && old.every((v,i) => v === next[i]) ? old : next);
    };
    update();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(row);
    observer?.observe(samples);
    window.addEventListener("resize",update);
    document.fonts?.addEventListener?.("loadingdone",update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize",update);
      document.fonts?.removeEventListener?.("loadingdone",update);
    };
  }, [signature]);
  const extra = links.filter(l => hidden.includes(l.url));
  const desktop = links.filter(l => !hidden.includes(l.url));
  const moreAt = desktop.findIndex(l => /^\/contact\/?(?:[?#]|$)/i.test(l.url));
  const row: (typeof links[number] | null)[] = [...desktop];
  if (extra.length) row.splice(moreAt < 0 ? row.length : moreAt, 0, null);

  return (
    <header
      className={
        (cms.header.sticky ? "sticky top-0 " : "") +
        "z-40 border-b border-border/70 bg-background/92 backdrop-blur-md"
      }
    >
      {(cms.settings.announcement || cms.settings.maintenance) && (
        <div className="bg-primary px-4 py-2 text-center text-xs text-primary-foreground">
          {cms.settings.maintenance ? "Website maintenance notice — " : ""}
          {cms.settings.announcement}
        </div>
      )}
      <div className="container-site aarvana-header-row flex items-center justify-between gap-4">
        <Brand />

        <nav
          ref={nav}
          className="relative hidden min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 lg:flex xl:gap-x-5 2xl:gap-x-7"
          aria-label="Primary"
        >
          <div aria-hidden="true" className="pointer-events-none invisible absolute inset-0 overflow-hidden">
            <div ref={measure} className="flex w-max">
              {links.map(l => <span key={l.url} data-url={l.url} className="eyebrow inline-flex items-center gap-1.5">
                {l.label}{l.url === "@projects" && <ChevronDown className="size-3.5" />}
              </span>)}
              <span className="eyebrow inline-flex items-center gap-1.5">More<ChevronDown className="size-3.5" /></span>
            </div>
          </div>
          {row.map((l, i) =>
            !l ? (
              <DropdownMenu key="more" modal={false}>
                <DropdownMenuTrigger className={navLink + " inline-flex cursor-pointer items-center gap-1.5"}>
                  More <ChevronDown className="size-3.5" aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={12} className="w-64 p-2">
                  {extra.map(item => (
                    <DropdownMenuItem key={item.url} asChild>
                      <a href={safeLink(item.url)} className="cursor-pointer px-4 py-3 break-words"
                        aria-current={item.url === pathname ? "page" : undefined}>
                        {item.label}
                      </a>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) :
            l.url === "@projects" ? (
              <DropdownMenu key={i} modal={false} open={dropdown} onOpenChange={setDropdown}>
                <DropdownMenuTrigger
                  onMouseEnter={() => setDropdown(true)}
                  className={`${navLink} inline-flex cursor-pointer items-center gap-1.5 outline-hidden focus-visible:text-primary`}
                >
                  {l.label}
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  onMouseLeave={() => setDropdown(false)}
                  align="center"
                  sideOffset={18}
                  className="w-72 border-border p-2 shadow-soft"
                >
                  {cms.dharkot.visible && cms.dharkot.menu && (
                    <DropdownMenuItem asChild className="cursor-pointer px-4 py-3">
                      <Link to={DHARKOT_RIDGE.to} className="flex flex-col items-start gap-0.5">
                        <span className="font-serif text-xl text-primary">{cms.dharkot.name}</span>
                        <span className={dropdownMeta}>{DHARKOT_RIDGE.location}</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {upcoming.map((p) => (
                    <DropdownMenuItem key={p.slug} asChild className="cursor-pointer px-4 py-3">
                      <Link
                        to="/projects/$slug"
                        params={{ slug: p.slug }}
                        className="flex flex-col items-start gap-0.5"
                      >
                        <span className="font-serif text-xl text-primary">{p.name}</span>
                        <span className={dropdownMeta}>{p.location}</span>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : safeLink(l.url) ? (
              <SiteNavLink
                key={i}
                href={safeLink(l.url)}
                className={navLink}
                aria-current={safeLink(l.url) === pathname ? "page" : undefined}
              >
                {l.label}
              </SiteNavLink>
            ) : null,
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          {!cms.header.hideThemeToggle && <ThemeToggle />}
          <SiteNavLink
            href={safeLink(cms.header.url) || "/contact"}
            className={`${btn.primary} aarvana-talk px-5 py-3 max-lg:hidden`}
          >
            <TalkLabel label={cms.header.button} />
          </SiteNavLink>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className={`group inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground ring-1 ring-gold/70 ring-offset-[3px] ring-offset-background transition-colors duration-300 hover:bg-forest-soft focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring lg:hidden`}
              aria-label="Open menu"
            >
              <span className="flex w-5 flex-col items-end gap-[5px]" aria-hidden="true">
                <span className="h-[1.5px] w-5 rounded-full bg-current transition-all duration-300 group-hover:w-3" />
                <span className="h-[1.5px] w-3 rounded-full bg-gold transition-all duration-300 group-hover:w-5" />
                <span className="h-[1.5px] w-4 rounded-full bg-current transition-all duration-300 group-hover:w-5" />
              </span>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="aarvana-mobile-menu w-full overflow-y-auto border-0 bg-background p-0 sm:max-w-none xl:max-w-[980px]"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
              <div className="grid min-h-full md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
                <div className="hidden flex-col justify-between bg-primary p-8 md:flex">
                  <div className="flex items-end justify-between border-b border-primary-foreground/15 pb-5">
                    <span className="font-serif text-2xl tracking-[0.14em] text-primary-foreground">
                      AARVANA
                    </span>
                    {cms.dharkot.visible && cms.dharkot.menu && (
                      <span className="eyebrow text-gold">Featured project</span>
                    )}
                  </div>
                  {cms.dharkot.visible && cms.dharkot.menu && (
                    <Link
                      to="/projects/dharkot-ridge"
                      onClick={close}
                      className="group relative my-8 block overflow-hidden"
                    >
                      <ProgressiveImage
                        src={picture.srcSm}
                        alt={picture.alt}
                        width={960}
                        height={540}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0 bg-linear-to-t from-forest-deep/85 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute bottom-6 left-6">
                        <p className="font-serif text-3xl text-primary-foreground">
                          {cms.dharkot.name}
                        </p>
                        <p className="mt-1 text-xs text-primary-foreground/80">
                          Dehradun, Uttarakhand • Artist impression
                        </p>
                      </div>
                    </Link>
                  )}
                  <p className="text-xs text-primary-foreground/60">{cms.brand.tagline}</p>
                </div>

                <div className="aarvana-mobile-menu-body flex flex-col px-5 pb-8 pt-8 sm:px-8 md:px-10">
                  <p className="eyebrow pr-14 text-gold-ink">Navigation</p>
                  <nav className="mt-5 flex flex-col" aria-label="Mobile">
                    {links.map((l, i) =>
                      l.url === "@projects" ? (
                        <details key={i} className="aarvana-mobile-projects" open>
                          <summary className={mobileLink}>
                            {l.label}
                            <ChevronDown
                              className="size-5 shrink-0 text-gold-ink"
                              aria-hidden="true"
                            />
                          </summary>
                          <div className="pl-3">
                            {cms.dharkot.visible && cms.dharkot.menu && (
                              <Link to={DHARKOT_RIDGE.to} onClick={close} className={mobileLink}>
                                {cms.dharkot.name}
                                {mobileArrow}
                              </Link>
                            )}
                            {upcoming.map((p) => (
                              <Link
                                key={p.slug}
                                to="/projects/$slug"
                                params={{ slug: p.slug }}
                                onClick={close}
                                className={mobileLink}
                              >
                                {p.name}
                                {mobileArrow}
                              </Link>
                            ))}
                          </div>
                        </details>
                      ) : safeLink(l.url) ? (
                        <SiteNavLink
                          key={i}
                          href={safeLink(l.url)}
                          onClick={close}
                          className={mobileLink}
                          aria-current={safeLink(l.url) === pathname ? "page" : undefined}
                        >
                          {l.label}
                          {mobileArrow}
                        </SiteNavLink>
                      ) : null,
                    )}
                  </nav>
                  <SiteNavLink
                    href={safeLink(cms.header.url) || "/contact"}
                    onClick={close}
                    className={`${btn.primary} aarvana-talk mt-7 w-full`}
                  >
                    <TalkLabel label={cms.header.button} />
                  </SiteNavLink>
                  <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-xs text-muted-foreground">
                    {cms.social
                      .filter((l) => l.enabled && safeLink(l.url))
                      .map((l) => (
                        <a key={l.label} href={safeLink(l.url)} target="_blank" rel="noreferrer">
                          {l.label}
                        </a>
                      ))}
                    {cms.contact.whatsapp && (
                      <a
                        href={"https://wa.me/" + cms.contact.whatsapp.replace(/\D/g, "")}
                        target="_blank"
                        rel="noreferrer"
                      >
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
