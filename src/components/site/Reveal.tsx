import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Fades content up as it scrolls into view. Content already on screen at load is never hidden,
 * and visitors who prefer reduced motion see everything immediately.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setState("hidden");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("shown");
          io.disconnect();
        }
      },
      // The large top margin also reveals content a visitor jumped past (anchor links, End key).
      { rootMargin: "100000px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        state !== "idle" && "reveal-anim",
        state === "hidden" && "reveal-hidden",
        state === "shown" && "aarvana-revealed",
        className,
      )}
      style={
        state === "shown" && delay
          ? { transitionDelay: `${Math.min(240, Math.max(0, delay))}ms` }
          : undefined
      }
    >
      {children}
    </div>
  );
}
