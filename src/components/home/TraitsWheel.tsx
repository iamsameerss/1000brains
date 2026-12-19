"use client";

// The ten traits as a scroll stepper: the row crossing the middle of the screen
// (or the one under the pointer) lights up and fills the sticky spotlight beside
// the list. Idea from the platform's Arc UI stepper / landing scroll-stepper (MIT);
// the trait details open in a shadcn Dialog.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { TRAITS, type ITrait } from "@/types";
import type { PageBlock } from "@/lib/page-content";
import { TRAIT_TARGETS, targetPageTitle } from "@/lib/traits";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { EASE } from "@/components/motion/tokens";
import { InViewTitle } from "@/components/motion/InViewTitle";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import DynamicIcon from "@/components/ui/DynamicIcon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** A trait as the home page gets it: `summary` is its description as plain text. */
export type HomeTrait = ITrait & { summary: string };

const FALLBACK: HomeTrait[] = TRAITS.map((t) => ({ ...t, summary: t.description, targetUrl: TRAIT_TARGETS[t.name] ?? "/" }));

const pad = (n: number) => String(n).padStart(2, "0");

function TraitMarquee({ names }: { names: string[] }) {
  // Two copies side by side; the strip slides by half its width and loops.
  const strip = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {names.map((name) => (
        <li
          key={name}
          className="flex items-center gap-8 pr-8 font-heading text-[clamp(1.75rem,1.2rem+2vw,3rem)] font-bold whitespace-nowrap text-foreground/85"
        >
          {name}
          <span className="text-[0.5em] text-accent">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="mask-fade-x overflow-hidden border-y border-border/70 py-5">
      <div className="animate-marquee flex w-max" style={{ ["--marquee-duration" as string]: "50s" }}>
        {strip(false)}
        {strip(true)}
      </div>
    </div>
  );
}

function Spotlight({ trait, index, total }: { trait: HomeTrait; index: number; total: number }) {
  const reduced = useReducedMotion();
  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-card-border bg-surface p-8 shadow-[0_20px_60px_var(--shadow-color)] xl:p-10">
      <div className="absolute inset-0 bg-dots opacity-70 mask-fade-b" />
      <div className="absolute -top-24 -right-24 size-72 bg-glow" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={trait.name}
          initial={reduced ? false : { opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced ? undefined : { opacity: 0, y: -8, filter: "blur(6px)" }}
          transition={{ duration: 0.35, ease: EASE.enter }}
          className="relative"
        >
          <div className="flex items-start justify-between">
            <div className="grid size-16 place-items-center rounded-2xl bg-accent text-white shadow-lg shadow-accent/30">
              <DynamicIcon name={trait.icon} className="size-8" />
            </div>
            <span className="font-mono text-sm text-muted">
              <span className="text-accent">{pad(index + 1)}</span> / {pad(total)}
            </span>
          </div>
          <h3 className="mt-8 font-heading text-headline font-bold text-heading">{trait.name}</h3>
          <p className="mt-4 line-clamp-5 font-body text-lead text-muted">{trait.summary}</p>
          {trait.targetUrl && (
            <Button asChild variant="link" className="mt-6 h-auto px-0 text-base">
              <Link href={trait.targetUrl}>
                Explore {targetPageTitle(trait.targetUrl)}
                <ArrowRight className="transition-transform group-hover/button:translate-x-1" />
              </Link>
            </Button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function TraitsWheel({ traits, heading }: { traits: HomeTrait[]; heading: PageBlock }) {
  const list = traits.length > 0 ? traits : FALLBACK;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<HomeTrait | null>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  // The row crossing the middle band of the viewport becomes active.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const row of rows.current) if (row) observer.observe(row);
    return () => observer.disconnect();
  }, [list.length]);

  const selected = list[Math.min(active, list.length - 1)];

  return (
    <section id="traits" className="relative scroll-mt-24 pt-8 pb-24 md:pb-32">
      <TraitMarquee names={list.map((t) => t.name)} />

      <div className="section-container mt-20 md:mt-28">
        <div className="mb-14 max-w-3xl md:mb-20">
          <p className="mb-4 font-mono text-xs tracking-[0.25em] text-accent uppercase">
            {pad(list.length)} traits · 1 identity
          </p>
          <InViewTitle text={heading.title ?? ""} highlight={heading.highlight} className="font-heading text-display font-bold text-heading" />
          {heading.subtitle && (
            <ScrollReveal delay={0.15}>
              <p className="mt-5 max-w-xl font-body text-lead text-muted">{heading.subtitle}</p>
            </ScrollReveal>
          )}
        </div>

        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          {/* Sticky spotlight (desktop) */}
          <div className="hidden lg:block">
            <div className="sticky top-28">{selected && <Spotlight trait={selected} index={active} total={list.length} />}</div>
          </div>

          <ol className="border-t border-border">
            {list.map((trait, i) => {
              const on = i === active;
              return (
                <li
                  key={trait._id || trait.name}
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  data-index={i}
                  className="border-b border-border"
                >
                  <button
                    type="button"
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setOpen(trait)}
                    aria-haspopup="dialog"
                    className="group relative flex w-full items-center gap-5 py-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring md:gap-7 md:py-7"
                  >
                    <span
                      aria-hidden
                      className={cn("absolute top-0 left-0 h-px bg-accent transition-[width] duration-500 ease-out", on ? "w-full" : "w-0")}
                    />
                    <span className={cn("w-8 shrink-0 font-mono text-sm transition-colors", on ? "text-accent" : "text-muted")}>{pad(i + 1)}</span>
                    <span
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-xl border transition-all duration-300",
                        on ? "-rotate-6 border-accent bg-accent text-white" : "border-card-border bg-surface text-primary",
                      )}
                    >
                      <DynamicIcon name={trait.icon} className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block font-heading text-2xl font-bold transition-all duration-300 md:text-3xl",
                          on ? "translate-x-1 text-accent" : "text-foreground",
                        )}
                      >
                        {trait.name}
                      </span>
                      <span className="mt-1 line-clamp-2 block font-body text-sm text-muted lg:hidden">{trait.summary}</span>
                    </span>
                    <ArrowUpRight
                      className={cn(
                        "size-5 shrink-0 transition-all duration-300",
                        on ? "translate-x-0.5 -translate-y-0.5 text-accent opacity-100" : "text-muted opacity-40",
                      )}
                    />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <Dialog open={open !== null} onOpenChange={(isOpen) => !isOpen && setOpen(null)}>
        <DialogContent>
          {open && (
            <>
              <div className="flex items-center gap-4 pr-8">
                <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-white shadow-lg shadow-accent/25">
                  <DynamicIcon name={open.icon} className="size-7" />
                </div>
                <div>
                  <DialogTitle>{open.name}</DialogTitle>
                  <p className="font-mono text-[0.7rem] tracking-[0.2em] text-muted uppercase">
                    Trait {pad(list.indexOf(open) + 1)} of {pad(list.length)}
                  </p>
                </div>
              </div>
              {/* Stored descriptions are sanitised on save (src/lib/sanitize.ts). */}
              <DialogDescription asChild>
                <div className="rich-text font-body text-base leading-relaxed text-muted" dangerouslySetInnerHTML={{ __html: open.description }} />
              </DialogDescription>
              {open.targetUrl && (
                <Button asChild size="lg" className="mt-2 w-full">
                  <Link href={open.targetUrl} onClick={() => setOpen(null)}>
                    Explore {targetPageTitle(open.targetUrl)}
                    <ArrowRight />
                  </Link>
                </Button>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
