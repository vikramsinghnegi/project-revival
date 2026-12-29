const base =
  "eyebrow inline-flex rounded-full items-center justify-center gap-3 px-7 py-4 transition-colors duration-300 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 cursor-pointer";

export const btn = {
  primary: `${base} bg-primary text-primary-foreground hover:bg-forest-soft`,
  gold: `${base} bg-gold text-forest-deep hover:bg-primary-foreground`,
  outline: `${base} border border-primary text-primary hover:bg-primary hover:text-primary-foreground`,
  outlineLight: `${base} border border-primary-foreground/50 text-primary-foreground hover:bg-primary-foreground hover:text-primary`,
} as const;

export const textLink =
  "eyebrow group inline-flex items-center gap-3 border-b border-gold pb-2 text-primary transition-colors hover:text-gold-ink";
