import { useCms } from "@/hooks/use-cms";
import { safeImage, safeLink } from "@/lib/cms";
import { Link } from "@tanstack/react-router";
import {
  Building2,
  MapPin,
  MessageCircle,
  Phone,
  Mail,
  Clock,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  X,
  Globe,
  ArrowUpRight,
  Pin,
} from "lucide-react";
import { contactEmail, phoneDigits, publishedSocial, telUrl } from "@/lib/footer-contact";

import { useProjects } from "@/hooks/use-projects";
import { BrandLogo, logoHeight } from "./BrandLogo";
import { LOGO_URL } from "@/lib/images";
import { COMPANY, DHARKOT_RIDGE } from "@/lib/site";

const link =
  "text-sm leading-relaxed text-primary-foreground/75 transition-colors hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-4";
const detail = "flex min-w-0 items-start gap-3";
const detailIcon = "mt-0.5 size-4 shrink-0 text-gold";
const platformIcons = {
  Instagram,
  Facebook,
  LinkedIn: Linkedin,
  YouTube: Youtube,
  WhatsApp: MessageCircle,
  Pinterest: Pin,
  X,
  Other: Globe,
};

export function Footer() {
  const cms = useCms();
  const upcoming = useProjects().filter((p) => cms.projects[p.slug]?.menu !== false);
  const social = publishedSocial(cms.social);
  const phone = telUrl(cms.contact.phone);
  const whatsapp = phoneDigits(cms.contact.whatsapp);
  const whatsappLabel =
    whatsapp && whatsapp === phoneDigits(cms.contact.phone)
      ? cms.contact.phone.trim()
      : "+" + whatsapp;
  const email = contactEmail(cms.contact.email);
  const map = safeLink(cms.contact.map);
  return (
    <footer className="bg-forest-deep text-primary-foreground">
      <div className="container-site grid gap-x-8 gap-y-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.8fr)_minmax(0,1fr)_minmax(0,1.25fr)] lg:py-16">
        <div>
          <div
            className={
              "inline-flex max-w-full items-center justify-center " +
              (cms.brand.footerLogoIvory ? "bg-background p-3" : "")
            }
          >
            <BrandLogo
              src={safeImage(cms.brand.logo) || LOGO_URL}
              fallback={LOGO_URL}
              alt={cms.brand.name}
              height={logoHeight(cms.brand.footerLogoHeight, 144, 60, 200)}
              maxWidth={280}
              lazy
            />
          </div>
          <p className="mt-5 max-w-xs break-words font-serif text-xl italic leading-relaxed text-primary-foreground/90">
            {cms.footer.description}
          </p>
        </div>

        <div>
          <p className="eyebrow text-gold">Explore</p>
          <ul className="mt-6 space-y-3">
            {cms.footerLinks
              .filter((l) => l.enabled && safeLink(l.url))
              .map((l, i) => (
                <li key={i}>
                  <a href={safeLink(l.url)} className={link}>
                    {l.label}
                  </a>
                </li>
              ))}
          </ul>
        </div>

        {cms.footer.showProjects && (
          <div>
            <p className="eyebrow text-gold">Projects</p>
            <ul className="mt-6 space-y-3">
              {cms.dharkot.visible && cms.dharkot.menu && (
                <li>
                  <Link to={DHARKOT_RIDGE.to} className={link}>
                    {cms.dharkot.name}
                  </Link>
                </li>
              )}
              {upcoming.map((p) => (
                <li key={p.slug}>
                  <Link to="/projects/$slug" params={{ slug: p.slug }} className={link}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {cms.footer.showContact && (
          <div className="min-w-0">
            <p className="eyebrow text-gold">Connect</p>
            <ul className="mt-6 space-y-3.5">
              {phone && (
                <li>
                  <a className={detail + " " + link} href={phone}>
                    <Phone className={detailIcon} aria-hidden="true" />
                    <span className="min-w-0 break-words">{cms.contact.phone.trim()}</span>
                  </a>
                </li>
              )}
              {whatsapp && (
                <li>
                  <a
                    className={detail + " " + link}
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className={detailIcon} aria-hidden="true" />
                    <span className="min-w-0 break-words">WhatsApp {whatsappLabel}</span>
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a className={detail + " " + link} href={"mailto:" + email}>
                    <Mail className={detailIcon} aria-hidden="true" />
                    <span className="min-w-0 [overflow-wrap:anywhere]">{email}</span>
                  </a>
                </li>
              )}
              {cms.contact.region.trim() && (
                <li className={detail + " text-sm leading-relaxed text-primary-foreground/75"}>
                  <MapPin className={detailIcon} aria-hidden="true" />
                  <span className="min-w-0 break-words">{cms.contact.region}</span>
                </li>
              )}
              {cms.contact.address.trim() && (
                <li className={detail + " text-sm leading-relaxed text-primary-foreground/75"}>
                  <Building2 className={detailIcon} aria-hidden="true" />
                  <span className="min-w-0 break-words">
                    <span className="mb-1 block text-xs text-primary-foreground/55">
                      Registered office
                    </span>
                    {cms.contact.address}
                    {map && (
                      <a
                        className={
                          "mt-2 inline-flex items-center gap-1 text-xs text-gold hover:underline"
                        }
                        href={map}
                        {...(map.startsWith("https:")
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        View map <ArrowUpRight className="size-3" aria-hidden="true" />
                      </a>
                    )}
                  </span>
                </li>
              )}
              {!!cms.contact.hours?.trim() && (
                <li className={detail + " text-sm leading-relaxed text-primary-foreground/75"}>
                  <Clock className={detailIcon} aria-hidden="true" />
                  <span className="min-w-0 break-words">{cms.contact.hours}</span>
                </li>
              )}
            </ul>
            {social.length > 0 && (
              <div className="mt-6 border-t border-primary-foreground/15 pt-5">
                <p className="eyebrow text-gold">Follow us</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {social.map(({ label, url, platform }, i) => {
                    const Icon = platformIcons[platform];
                    return (
                      <li key={url + i}>
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={label}
                          title={label}
                          className="inline-flex size-10 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors hover:border-gold hover:bg-gold hover:text-forest-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2"
                        >
                          <Icon className="size-[18px]" aria-hidden="true" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="container-site">
        <div className="border-t border-primary-foreground/12" />
        <p className="max-w-4xl pt-8 text-xs leading-relaxed text-primary-foreground/55">
          <span className="text-primary-foreground/80">Project disclosure.</span>{" "}
          {cms.footer.disclaimer} Nothing on this website is a property offer, booking or legal
          record.
        </p>
      </div>

      {/* Large faded brand name sitting behind the closing line */}
      <div className="relative isolate overflow-hidden">
        <span
          data-testid="footer-wordmark"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 translate-y-[5%] select-none whitespace-nowrap text-center font-sans text-[17.5vw] font-bold leading-none tracking-[0.02em] text-primary-foreground/[0.045]"
        >
          AARVANA
        </span>
        <div className="container-site pb-7 pt-[9vw]">
          <div className="flex flex-col gap-3 border-t border-primary-foreground/15 pt-6 text-xs tracking-[0.08em] text-primary-foreground/60 sm:flex-row sm:items-center sm:justify-between">
            <p>
              {cms.footer.copyright ||
                "© " +
                  new Date().getFullYear() +
                  " " +
                  cms.brand.name +
                  " · LLPIN " +
                  COMPANY.llpin}
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Link to="/privacy" className="transition-colors hover:text-gold">
                Privacy
              </Link>
              <Link to="/privacy" hash="disclosures" className="transition-colors hover:text-gold">
                Project disclosures
              </Link>
              {cms.pages
                .filter(
                  (p) =>
                    p.published &&
                    ["privacy", "terms-and-conditions", "disclaimer", "cookie-policy"].includes(
                      p.slug,
                    ),
                )
                .map((p) => (
                  <a key={p.slug} href={"/pages/" + p.slug}>
                    {p.title}
                  </a>
                ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
