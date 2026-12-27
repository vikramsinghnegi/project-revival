import { Link } from "@tanstack/react-router";
import { Instagram, MapPin, MessageCircle } from "lucide-react";

import { LOGO_URL } from "@/lib/images";
import { DISCLAIMER, PROJECTS, SITE } from "@/lib/site";

const link = "text-sm text-primary-foreground/75 transition-colors hover:text-gold";

export function Footer() {
  return (
    <footer className="bg-forest-deep text-primary-foreground">
      <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:py-20">
        <div>
          <div className="inline-block bg-background p-5">
            <img src={LOGO_URL} alt="Aarvana Estate LLP — Rooted in Dehradun, built for tomorrow" width={900} height={798} loading="lazy" className="h-36 w-auto" />
          </div>
          <p className="mt-6 max-w-xs font-serif text-2xl italic text-primary-foreground/90">{SITE.tagline}</p>
        </div>

        <div>
          <p className="eyebrow text-gold">Explore</p>
          <ul className="mt-6 space-y-3">
            <li><Link to="/" className={link}>Home</Link></li>
            <li><Link to="/about" className={link}>About Us</Link></li>
            <li><Link to="/gallery" className={link}>Gallery</Link></li>
            <li><Link to="/contact" className={link}>Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow text-gold">Projects</p>
          <ul className="mt-6 space-y-3">
            {PROJECTS.map((p) => (
              <li key={p.id}>
                <Link to={p.to} className={link}>{p.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow text-gold">Connect</p>
          <ul className="mt-6 space-y-4">
            <li>
              <a href={`https://wa.me/${SITE.whatsappNumber}`} target="_blank" rel="noreferrer" className={`${link} inline-flex items-center gap-3`}>
                <MessageCircle className="size-4 shrink-0 text-gold" aria-hidden="true" />
                WhatsApp {SITE.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" className={`${link} inline-flex items-center gap-3`}>
                <Instagram className="size-4 shrink-0 text-gold" aria-hidden="true" />
                {SITE.instagramHandle}
              </a>
            </li>
            <li className="inline-flex items-center gap-3 text-sm text-primary-foreground/75">
              <MapPin className="size-4 shrink-0 text-gold" aria-hidden="true" />
              {SITE.region}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-foreground/12">
        <div className="container-site space-y-5 py-8">
          <p className="max-w-4xl text-xs leading-relaxed text-primary-foreground/55">
            <span className="text-primary-foreground/80">Project disclosure.</span> {DISCLAIMER} Nothing on this website is a
            property offer, booking or legal record.
          </p>
          <div className="flex flex-col gap-3 text-xs text-primary-foreground/55 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.</p>
            <div className="flex gap-6">
              <Link to="/privacy" className="transition-colors hover:text-gold">Privacy</Link>
              <Link to="/admin" className="transition-colors hover:text-gold">Admin</Link>
              <Link to="/privacy" hash="disclosures" className="transition-colors hover:text-gold">Project disclosures</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
