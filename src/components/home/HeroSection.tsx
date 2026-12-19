"use client";

// The studio desk: his name written in ink (Devanagari, drawn stroke by stroke),
// the English name with a hand-drawn underline, a rotating trait in his
// handwriting, and a cube of his real work beside a film-leader countdown.
// Everything is in the server HTML; motion stops under reduced motion.
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { TRAITS } from "@/types";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { EASE } from "@/components/motion/tokens";
import { Button } from "@/components/ui/button";
import { Scribble } from "@/components/studio/Scribble";
import { WorkCube, type CubeFace } from "@/components/studio/WorkCube";
import { FilmLeader } from "@/components/studio/FilmLeader";

interface HeroTrait {
  name: string;
}

interface DBSettings {
  heroTitle?: string;
  heroSubtitle?: string;
}

/** His name in Devanagari, written in ink above the English one. */
const NAME_DEVANAGARI = "समीर सहस्रबुद्धे";

const delay = (ms: number) => ({ ["--enter-delay" as string]: `${ms}ms` });

/** Cycles through the trait names, one every few seconds. */
function useRotatingIndex(length: number, ms = 2600) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduced || length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % length), ms);
    return () => clearInterval(id);
  }, [reduced, length, ms]);
  return index;
}

export default function HeroSection({
  traits,
  settings,
  lead,
  cube,
}: {
  traits: HeroTrait[];
  settings: DBSettings | null;
  /** A short plain-text introduction (the bio's opening, or the tagline). */
  lead: string;
  /** Six pieces of work for the cube's faces. */
  cube: CubeFace[];
}) {
  const list = traits.length > 0 ? traits : TRAITS;
  const index = useRotatingIndex(list.length);
  const reduced = useReducedMotion();
  const title = settings?.heroTitle || "Sameer Sahasrabudhe";
  const current = list[index]?.name ?? "";

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-20 md:pt-32 lg:min-h-[100svh]">
      <div className="absolute inset-0 -z-10 bg-graph opacity-60 mask-fade-radial" />
      <div className="absolute -top-40 -right-40 -z-10 size-[36rem] bg-glow opacity-70" />

      <div className="section-container grid items-center gap-16 lg:grid-cols-[1.25fr_1fr]">
        <div className="text-center lg:text-left">
          <p className="enter font-mono text-[0.72rem] tracking-[0.28em] text-muted uppercase" style={delay(0)}>
            {settings?.heroSubtitle || "Professor of Practice in Design · IIT Gandhinagar"}
          </p>

          {/* The name, written in ink */}
          <svg viewBox="0 0 720 150" aria-hidden className="mx-auto mt-6 h-auto w-full max-w-[34rem] overflow-visible text-accent lg:mx-0">
            <text
              x="0"
              y="112"
              className="ink-write"
              style={{ fontFamily: "var(--font-yatra)", fontSize: 118 }}
              fill="currentColor"
              stroke="currentColor"
              strokeWidth={1.4}
            >
              {NAME_DEVANAGARI}
            </text>
          </svg>

          <h1 className="relative mt-1 font-heading text-hero font-bold text-heading">
            <span className="enter-text inline-block" style={delay(500)}>
              {title}
            </span>
            <Scribble
              shape="double"
              delay={1600}
              strokeWidth={3}
              className="absolute -bottom-3 left-1/2 h-5 w-[min(100%,34rem)] -translate-x-1/2 lg:left-0 lg:translate-x-0"
            />
          </h1>

          {/* Rotating trait, in handwriting. All of them are read once to screen readers. */}
          <p
            className="enter mt-8 flex items-baseline justify-center gap-3 font-hand text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-none font-bold lg:justify-start"
            style={delay(800)}
          >
            <span className="text-muted">the</span>
            <span className="relative inline-grid text-accent">
              <span className="sr-only">{list.map((t) => t.name).join(", ")}</span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={current}
                  aria-hidden
                  initial={reduced ? false : { opacity: 0, y: "0.4em", rotate: -4, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, rotate: -2, filter: "blur(0px)" }}
                  exit={reduced ? undefined : { opacity: 0, y: "-0.4em", filter: "blur(6px)" }}
                  transition={{ duration: 0.5, ease: EASE.enter }}
                  className="col-start-1 row-start-1 whitespace-nowrap"
                >
                  {current}
                </motion.span>
              </AnimatePresence>
            </span>
          </p>

          <p className="enter mx-auto mt-7 max-w-xl font-body text-lead text-muted lg:mx-0" style={delay(950)}>
            {lead}
          </p>

          <div className="enter mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start" style={delay(1050)}>
            <Button asChild size="xl">
              <Link href="#work">
                See the work
                <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/about">About &amp; connect</Link>
            </Button>
          </div>
        </div>

        {/* The desk: a cube of work, the film leader and a pencilled hint */}
        <div className="enter relative mx-auto grid place-items-center py-10" style={delay(400)}>
          <div className="absolute inset-[-10%] -z-10 bg-glow" />
          <WorkCube faces={cube} />
          <FilmLeader className="absolute -top-2 -left-4 scale-75 sm:-left-10 sm:scale-90" />
          <div className="absolute -right-2 -bottom-6 flex items-end gap-1 sm:-right-10">
            <Scribble shape="arrow" strokeWidth={2.5} delay={2200} className="mb-6 h-10 w-14 -scale-x-100 rotate-[200deg]" />
            <span className="font-hand text-2xl font-bold text-accent" style={{ rotate: "-6deg" }}>
              drag me
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
