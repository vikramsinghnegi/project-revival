import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Menu } from "lucide-react";
import { useState } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { EMBLEM_URL, IMAGES } from "@/lib/images";
import { PROJECTS, SITE } from "@/lib/site";

import { btn } from "./styles";

const navLink =
  "eyebrow relative py-2 text-foreground/80 transition-colors hover:text-primary after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 data-[status=active]:text-primary data-[status=active]:after:scale-x-100";

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" {...(onClick ? { onClick } : {})} className="flex min-w-0 items-center gap-3" aria-label="Aarvana Estates — home">
      <img src={EMBLEM_URL} alt="" width={400} height={204} className="h-11 w-auto shrink-0 md:h-12" />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate font-serif text-2xl font-semibold tracking-[0.14em] text-primary md:text-[1.7rem]">
          AARVANA
        </span>
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.42em] text-gold-ink">
          Estates LLP
        </span>
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/92 backdrop-blur-md">
      <div className="container-site flex h-20 items-center justify-between gap-6">
        <Brand />

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
          <Link to="/" className={navLink} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/about" className={navLink}>
            About Us
          </Link>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger className={`${navLink} inline-flex cursor-pointer items-center gap-1.5 outline-hidden focus-visible:text-primary`}>
              Projects
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" sideOffset={18} className="w-72 border-border p-2 shadow-soft">
              {PROJECTS.map((p) => (
                <DropdownMenuItem key={p.id} asChild className="cursor-pointer px-4 py-3">
                  <Link to={p.to} className="flex flex-col items-start gap-0.5">
                    <span className="font-serif text-xl text-primary">{p.name}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      {p.location}
                    </span>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Link to="/gallery" className={navLink}>
            Gallery
          </Link>
          <Link to="/contact" className={navLink}>
            Contact Us
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link to="/contact" className={`${btn.primary} hidden px-6 py-3.5 sm:inline-flex`}>
            Enquire Now
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="inline-flex size-11 cursor-pointer items-center justify-center border border-border text-primary transition-colors hover:bg-secondary lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right" className="w-full overflow-y-auto border-0 bg-background p-0 sm:max-w-none">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
              <div className="grid min-h-full md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
                <div className="hidden flex-col justify-between bg-primary p-10 md:flex">
                  <div className="flex items-end justify-between border-b border-primary-foreground/15 pb-5">
                    <span className="font-serif text-2xl tracking-[0.14em] text-primary-foreground">AARVANA</span>
                    <span className="eyebrow text-gold">Featured project</span>
                  </div>
                  <Link to="/projects/dharkot-ridge" onClick={close} className="group relative my-8 block overflow-hidden">
                    <img
                      src={IMAGES.villasSunrise.srcSm}
                      alt={IMAGES.villasSunrise.alt}
                      width={960}
                      height={540}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-forest-deep/85 to-transparent" aria-hidden="true" />
                    <div className="absolute bottom-6 left-6">
                      <p className="font-serif text-4xl text-primary-foreground">Dharkot Ridge</p>
                      <p className="mt-1 text-xs text-primary-foreground/80">Dehradun, Uttarakhand • Artist impression</p>
                    </div>
                  </Link>
                  <p className="text-xs text-primary-foreground/60">{SITE.tagline}</p>
                </div>

                <div className="flex flex-col px-7 pb-10 pt-8 md:px-12">
                  <p className="eyebrow text-gold-ink">Navigation</p>
                  <nav className="mt-8 flex flex-col" aria-label="Mobile">
                    {(
                      [
                        { to: "/", label: "Home" },
                        { to: "/about", label: "About Us" },
                        { to: "/projects/dharkot-ridge", label: "Dharkot Ridge" },
                        { to: "/projects/aurelia-villa-thanno", label: "Aurelia Villa – Thanno" },
                        { to: "/gallery", label: "Gallery" },
                        { to: "/contact", label: "Contact Us" },
                      ] as const
                    ).map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={close}
                        activeOptions={{ exact: true }}
                        className="group flex items-center justify-between border-b border-border py-4 font-serif text-3xl text-primary transition-colors hover:text-gold-ink data-[status=active]:text-gold-ink"
                      >
                        {item.label}
                        <ArrowRight className="size-5 -translate-x-2 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 group-data-[status=active]:translate-x-0 group-data-[status=active]:opacity-100" aria-hidden="true" />
                      </Link>
                    ))}
                  </nav>
                  <Link to="/contact" onClick={close} className={`${btn.primary} mt-10 w-full`}>
                    Schedule a Site Visit
                  </Link>
                  <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-xs text-muted-foreground">
                    <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-primary">
                      Instagram
                    </a>
                    <a href={`https://wa.me/${SITE.whatsappNumber}`} target="_blank" rel="noreferrer" className="hover:text-primary">
                      WhatsApp
                    </a>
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
