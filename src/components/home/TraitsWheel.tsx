"use client";

// The ten traits as frames on a strip of film. On large screens the strip runs
// sideways as the page scrolls (a sticky scene); elsewhere, and under reduced
// motion, it is a plain sideways-scrolling row. Each frame shows a piece of his
// work for that trait; hovering can tap a tabla note (sound is off until asked
// for); clicking opens the trait in a shadcn Dialog.
import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Drum, VolumeX } from "lucide-react";
import { TRAITS, type ITrait } from "@/types";
import type { PageBlock } from "@/lib/page-content";
import { TRAIT_TARGETS, targetPageTitle } from "@/lib/traits";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useMediaQuery } from "@/hooks/use-media-query";
import { InViewTitle } from "@/components/motion/InViewTitle";
import { HandNote } from "@/components/studio/HandNote";
import { playTabla, useTabla } from "@/components/studio/tabla";
import DynamicIcon from "@/components/ui/DynamicIcon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** A trait as the home page gets it: `summary` is plain text, `image` a piece of his work. */
export type HomeTrait = ITrait & { summary: string; image?: string };

const FALLBACK: HomeTrait[] = TRAITS.map((t) => ({ ...t, summary: t.description, targetUrl: TRAIT_TARGETS[t.name] ?? "/" }));
const pad = (n: number) => String(n).padStart(2, "0");

function Frame({ trait, index, onOpen, onHover }: { trait: HomeTrait; index: number; onOpen: () => void; onHover: () => void }) {
  return (
    <li className="w-[17rem] shrink-0 snap-center sm:w-[21rem]">
      <button
        type="button"
        onClick={onOpen}
        onPointerEnter={onHover}
        onFocus={onHover}
        aria-haspopup="dialog"
        className="group block w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] bg-black">
          {trait.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin images from any host
            <img
              src={trait.image}
              alt=""
              loading="lazy"
              className="size-full object-cover opacity-80 grayscale-[0.7] sepia-[0.35] transition-all duration-500 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0 group-hover:sepia-0"
            />
          ) : (
            <div className="grid size-full place-items-center bg-gradient-to-br from-accent-dark to-primary-dark text-white/80">
              <DynamicIcon name={trait.icon} className="size-16" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <span className="absolute top-3 left-3 grid size-9 place-items-center rounded-full bg-accent text-white shadow-lg transition-transform duration-300 group-hover:-rotate-12">
            <DynamicIcon name={trait.icon} className="size-4.5" />
          </span>
          <div className="absolute inset-x-4 bottom-3">
            <p className="font-heading text-[1.7rem] leading-tight font-bold text-white">{trait.name}</p>
            <p className="mt-1 line-clamp-2 font-hand text-lg leading-tight text-white/80">{trait.summary}</p>
          </div>
        </div>
      </button>
      {/* Edge print, as on real film stock */}
      <p className="mt-1.5 flex justify-between px-1 font-mono text-[0.6rem] tracking-[0.2em] text-[#e0a15f]/80 uppercase">
        <span>1000B ▸ {pad(index + 1)}A</span>
        <span>{trait.name.slice(0, 10)}</span>
      </p>
    </li>
  );
}

export default function TraitsWheel({ traits, heading }: { traits: HomeTrait[]; heading: PageBlock }) {
  const list = traits.length > 0 ? traits : FALLBACK;
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const pinned = wide && !reduced;

  const [open, setOpen] = useState<HomeTrait | null>(null);
  const tabla = useTabla();

  // Sticky scene: the strip moves left by however much wider it is than the screen.
  const scene = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  useLayoutEffect(() => {
    if (!pinned || !track.current) return;
    const el = track.current;
    const measure = () => setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned, list.length]);
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance]);

  const header = (
    <div className="section-container flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <p className="mb-4 font-mono text-xs tracking-[0.25em] text-accent uppercase">{pad(list.length)} traits · 1 reel</p>
        <InViewTitle text={heading.title ?? ""} highlight={heading.highlight} className="font-heading text-display font-bold text-heading" />
        {heading.subtitle && <p className="mt-4 max-w-xl font-body text-lead text-muted">{heading.subtitle}</p>}
      </div>
      <div className="flex flex-col items-start gap-2 md:items-end">
        <Button type="button" variant="outline" onClick={tabla.toggle} aria-pressed={tabla.on} className="gap-2.5">
          {tabla.on ? (
            <>
              <Drum />
              Tabla on
              {/* Little sound bars that dance while it can play */}
              <span aria-hidden className="flex h-3.5 items-end gap-[2px]">
                {[0, 1, 2].map((n) => (
                  <span
                    key={n}
                    className={cn("w-[3px] rounded-full bg-accent", tabla.ready ? "motion-safe:animate-[tabla-bar_0.9s_ease-in-out_infinite]" : "h-1")}
                    style={{ animationDelay: `${n * 0.15}s`, height: tabla.ready ? undefined : 4 }}
                  />
                ))}
              </span>
            </>
          ) : (
            <>
              <VolumeX />
              Tabla off
            </>
          )}
        </Button>
        <HandNote className="text-xl" tilt={2}>
          {tabla.on && !tabla.ready
            ? "click anywhere, then hover a frame ♪"
            : pinned
              ? "scroll to roll the film →"
              : "swipe the reel →"}
        </HandNote>
      </div>
    </div>
  );

  const strip = (
    // The perforations are part of the film, so they roll with the frames.
    <div
      className={cn(
        "relative bg-film shadow-[0_30px_60px_rgba(0,0,0,0.25)]",
        !pinned && "snap-x snap-mandatory scroll-px-6 overflow-x-auto [scrollbar-width:none]",
      )}
    >
      <motion.div ref={track} style={pinned ? { x } : undefined} className="w-max min-w-full">
        <div className="sprocket-row [--pitch:1.9rem]" />
        <ul className={cn("flex gap-4 px-6 py-1.5 sm:gap-5", pinned && "pr-30")}>
          {list.map((trait, i) => (
            <Frame
              key={trait._id || trait.name}
              trait={trait}
              index={i}
              onOpen={() => setOpen(trait)}
              onHover={() => tabla.on && playTabla(i)}
            />
          ))}
        </ul>
        <div className="sprocket-row [--pitch:1.9rem]" />
      </motion.div>
    </div>
  );

  return (
    <section
      id="traits"
      ref={scene}
      className="relative scroll-mt-24 overflow-x-clip"
      style={pinned ? { height: `calc(100vh + ${distance}px)` } : undefined}
    >
      <div className={cn(pinned ? "sticky top-0 flex h-screen flex-col justify-center gap-12 overflow-hidden pt-16" : "flex flex-col gap-12 py-14 md:py-20")}>
        {header}
        <div className="-rotate-1">{strip}</div>
      </div>

      <Dialog open={open !== null} onOpenChange={(isOpen) => !isOpen && setOpen(null)}>
        <DialogContent className="p-0 md:p-0">
          {open && (
            <>
              {open.image && (
                <div className="relative aspect-[16/9] bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin images from any host */}
                  <img src={open.image} alt="" className="size-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
                </div>
              )}
              <div className={cn("grid gap-4 p-6 md:p-8", open.image && "-mt-16 pt-0 md:pt-0")}>
                <div className="relative flex items-center gap-4 pr-8">
                  <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-white shadow-lg shadow-accent/25">
                    <DynamicIcon name={open.icon} className="size-7" />
                  </div>
                  <div>
                    <DialogTitle>{open.name}</DialogTitle>
                    <p className="font-mono text-[0.7rem] tracking-[0.2em] text-muted uppercase">
                      Frame {pad(list.indexOf(open) + 1)} of {pad(list.length)}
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
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
