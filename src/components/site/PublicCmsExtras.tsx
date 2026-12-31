import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { MessageCircle, X } from "lucide-react";
import { useCms } from "@/hooks/use-cms";
import { safeImage, safeLink } from "@/lib/cms";
import { EnquiryForm } from "./EnquiryForm";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { btn } from "./styles";
export function PublicCmsExtras() {
  const cms = useCms();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [popup, setPopup] = useState<string | null>(null);
  const eligible = cms.popups.filter(
    (p) =>
      p.enabled &&
      (!p.page || p.page === path) &&
      (!p.start || new Date(p.start).getTime() <= Date.now()) &&
      (!p.end || new Date(p.end).getTime() > Date.now()),
  );
  const next = eligible[0];
  const current = eligible.find((p) => p.id === popup);
  useEffect(() => {
    setPopup(null);
    if (!next) return;
    try {
      if (next.frequency === "session" && sessionStorage.getItem("aarvana-popup-" + next.id))
        return;
    } catch {}
    const timer = setTimeout(
      () => {
        setPopup(next.id);
        try {
          if (next.frequency === "session") sessionStorage.setItem("aarvana-popup-" + next.id, "1");
        } catch {}
      },
      Math.max(0, Math.min(300, next.delay || 0)) * 1000,
    );
    return () => clearTimeout(timer);
  }, [next?.id, path, next?.delay, next?.frequency]);
  useEffect(() => {
    const root = document.documentElement;
    const previous: Record<string, string> = {};
    const vars = {
      "--primary": cms.brand.primary,
      "--background": cms.brand.background,
      "--gold": cms.brand.gold,
    };
    for (const [key, value] of Object.entries(vars)) {
      if (/^#[0-9a-f]{6}$/i.test(value)) {
        previous[key] = root.style.getPropertyValue(key);
        root.style.setProperty(key, value);
      }
    }
    return () => {
      Object.keys(previous).forEach((k) => root.style.setProperty(k, previous[k]!));
    };
  }, [cms.brand.primary, cms.brand.background, cms.brand.gold]);
  useEffect(() => {
    const u = safeImage(cms.brand.favicon);
    if (!u) return;
    const el = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!el) return;
    const prev = el.href;
    el.href = u;
    return () => {
      el.href = prev;
    };
  }, [cms.brand.favicon]);
  useEffect(() => {
    if (cms.seo.noindex) {
      const el = document.createElement("meta");
      el.name = "robots";
      el.content = "noindex";
      document.head.append(el);
      return () => el.remove();
    }
    return undefined;
  }, [cms.seo.noindex]);
  const w = cms.whatsapp;
  const tip = w.tooltip?.trim() || "";
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => setDismissed(false), [path, tip, w.alwaysShowTooltip]);
  const number = w.number.replace(/\D/g, "");
  const visible = w.enabled && number.length >= 10 && (!w.page || w.page === path);
  return (
    <>
      {visible && (
        <a
          href={"https://wa.me/" + number + "?text=" + encodeURIComponent(w.message)}
          target="_blank"
          rel="noreferrer"
          aria-label={tip || "WhatsApp"}
          data-side={w.position === "left" ? "left" : "right"}
          data-pinned={!!w.alwaysShowTooltip}
          data-dismissed={dismissed}
          onKeyDown={event => { if (event.key === "Escape") setDismissed(true); }}
          onPointerEnter={() => setDismissed(false)}
          onFocus={() => setDismissed(false)}
          className="aarvana-whatsapp fixed z-40 bottom-6 flex size-14 items-center justify-center rounded-full shadow-xl text-white transition-transform hover:scale-105"
          style={{
            background: /^#[0-9a-f]{6}$/i.test(w.color) ? w.color : "#128c7e",
            ...(w.position === "left" ? { left: "1.5rem" } : { right: "1.5rem" }),
          }}
        >
          <MessageCircle size={28} aria-hidden="true" />
          {tip && <span key={path} className="aarvana-whatsapp-tip" aria-hidden="true">{tip}</span>}
        </a>
      )}
      {current && (
        <Dialog
          open
          onOpenChange={(v) => {
            if (!v) setPopup(null);
          }}
        >
          <DialogContent className="max-h-[85vh] overflow-y-auto bg-background sm:max-w-xl">
            <DialogTitle className="text-4xl">{current.title}</DialogTitle>
            <DialogDescription>{current.text}</DialogDescription>
            {safeImage(current.image) && (
              <img
                src={safeImage(current.image)}
                alt={current.title}
                className="max-h-[40vh] w-full rounded-md object-contain"
              />
            )}
            {safeLink(current.link) && current.button && (
              <a href={current.link} className={btn.primary}>
                {current.button}
              </a>
            )}
            {current.enquiry && <EnquiryForm />}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
