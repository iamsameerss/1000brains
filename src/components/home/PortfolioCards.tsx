"use client";

// The four portfolio dimensions as a bento grid. Card styling follows the
// platform's Arc UI cards (rounded-[2rem], soft border, hover lift); the light
// that follows the pointer is our own, done with two CSS variables.
import Link from "next/link";
import type { PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import type { PageBlock } from "@/lib/page-content";
import { cn } from "@/lib/utils";
import { InViewTitle } from "@/components/motion/InViewTitle";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Badge } from "@/components/ui/badge";
import DynamicIcon from "@/components/ui/DynamicIcon";

/** Moves the card's light to the pointer. */
function trackPointer(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--x", `${event.clientX - rect.left}px`);
  el.style.setProperty("--y", `${event.clientY - rect.top}px`);
}

// Card shapes on large screens: a tall lead card, then three around it.
const LAYOUT = ["lg:col-span-7 lg:row-span-2", "lg:col-span-5", "lg:col-span-5", "lg:col-span-12"];

export default function PortfolioCards({ block }: { block: PageBlock }) {
  const cards = block.items ?? [];

  return (
    <section id="portfolio" className="relative scroll-mt-24 py-24 md:py-32">
      <div className="section-container">
        <div className="mb-14 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-4 font-mono text-xs tracking-[0.25em] text-accent uppercase">Portfolio</p>
            <InViewTitle text={block.title ?? ""} highlight={block.highlight} className="font-heading text-display font-bold text-heading" />
          </div>
          {block.subtitle && (
            <ScrollReveal delay={0.1}>
              <p className="max-w-sm font-body text-lead text-muted md:text-right">{block.subtitle}</p>
            </ScrollReveal>
          )}
        </div>

        <ScrollReveal stagger={0.08} className="grid auto-rows-fr gap-5 md:grid-cols-2 lg:grid-cols-12">
          {cards.map((card, i) => {
            const tags = (card.meta ?? "").split(",").map((t) => t.trim()).filter(Boolean);
            const lead = i === 0;
            return (
              <Link
                key={`${card.title}-${i}`}
                data-reveal
                href={card.link || "/"}
                onPointerMove={trackPointer}
                className={cn(
                  "group relative isolate flex min-h-72 flex-col overflow-hidden rounded-[2rem] border border-card-border p-7 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_24px_60px_var(--shadow-color)] md:p-9",
                  lead ? "bg-primary text-white dark:bg-surface" : "bg-surface text-foreground",
                  LAYOUT[i % LAYOUT.length],
                )}
              >
                {/* Pointer light */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: "radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), color-mix(in srgb, var(--accent) 22%, transparent), transparent 70%)" }}
                />
                {lead && <span aria-hidden className="absolute inset-0 -z-20 bg-grid opacity-40 mask-fade-radial" />}

                {/* Big outlined number */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute -right-2 -bottom-8 font-heading text-[9rem] leading-none font-bold transition-transform duration-500 select-none group-hover:-translate-y-2 md:text-[11rem]",
                    lead ? "text-white/[0.07]" : "text-primary/[0.06]",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      "grid size-14 place-items-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6",
                      lead ? "bg-accent text-white" : "bg-accent/10 text-accent ring-1 ring-accent/20",
                    )}
                  >
                    <DynamicIcon name={card.icon} className="size-7" />
                  </span>
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-full border transition-all duration-300 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-white",
                      lead ? "border-white/25 text-white" : "border-border text-foreground",
                    )}
                  >
                    <ArrowUpRight className="size-5 -rotate-45" />
                  </span>
                </div>

                <div className="mt-auto pt-12">
                  <h3 className={cn("font-heading font-bold", lead ? "text-headline text-white" : "text-3xl text-foreground")}>{card.title}</h3>
                  {card.text && <p className={cn("mt-3 max-w-md font-body", lead ? "text-lead text-white/75" : "text-muted")}>{card.text}</p>}
                  {tags.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <Badge key={tag} variant={lead ? "outline" : "mono"} className={lead ? "border-white/20 bg-white/10 text-white" : undefined}>
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
