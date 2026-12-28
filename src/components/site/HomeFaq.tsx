import * as Accordion from "@radix-ui/react-accordion";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import type { HomeFaq as FaqContent } from "@/lib/home-faq";
import { visibleFaqItems } from "@/lib/home-faq";
import { Eyebrow } from "./Section";
import { Reveal } from "./Reveal";

export function HomeFaq({ faq }: { faq: FaqContent }) {
  const items = visibleFaqItems(faq);
  if (!items.length) return null;
  return (
    <section
      id="faq"
      aria-labelledby="home-faq-title"
      className="scroll-mt-24 bg-background py-12 sm:py-16 lg:py-20"
    >
      <div className="container-site grid items-start gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:gap-16">
        <Reveal className="min-w-0">
          <Eyebrow>Frequently asked questions</Eyebrow>
          <h2
            id="home-faq-title"
            className="mt-5 text-4xl leading-[1.08] sm:text-5xl lg:text-6xl wrap-break-word"
          >
            {faq.title}
          </h2>
          {faq.text && (
            <p className="mt-4 max-w-md whitespace-pre-line text-base leading-relaxed text-muted-foreground">
              {faq.text}
            </p>
          )}
          <a
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 border-b border-gold pb-1 text-sm font-semibold text-primary transition-colors hover:text-gold-ink"
          >
            Contact our team <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </Reveal>
        <Reveal delay={100} className="min-w-0">
          <Accordion.Root
            type="single"
            collapsible
            className="overflow-hidden rounded-2xl border border-border bg-card px-4 shadow-soft sm:px-6"
          >
            {items.map((item) => (
              <Accordion.Item
                key={item.id}
                value={item.id}
                className="border-b border-border last:border-b-0"
              >
                <Accordion.Header className="font-sans">
                  <Accordion.Trigger className="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 py-4 text-left font-sans text-base font-semibold leading-snug text-primary outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-inset hover:text-gold-ink">
                    <span className="min-w-0 wrap-break-word">{item.question}</span>
                    <span
                      className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/60 text-gold-ink transition-colors group-data-[state=open]:bg-primary group-data-[state=open]:text-primary-foreground"
                      aria-hidden="true"
                    >
                      <Plus className="size-4 transition-transform duration-300 group-data-[state=open]:rotate-90 group-data-[state=open]:opacity-0 motion-reduce:transition-none" />
                      <Minus className="absolute size-4 opacity-0 transition-opacity duration-300 group-data-[state=open]:opacity-100 motion-reduce:transition-none" />
                    </span>
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="aarvana-faq-answer overflow-hidden">
                  <p className="whitespace-pre-line wrap-break-word pb-5 pr-2 text-sm leading-relaxed text-muted-foreground sm:text-base sm:pr-10">
                    {item.answer}
                  </p>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </Reveal>
      </div>
    </section>
  );
}
