"use client";

// The studio desk: his name written in ink (Devanagari, drawn stroke by stroke),
// the English name with a hand-drawn underline, a rotating trait in his
// handwriting, and a pile of prints. The pile
// has one print per trait and follows the rotating trait: when the trait
// changes, its own top piece of work comes to the top of the pile.
// Everything is in the server HTML; motion stops under reduced motion.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { EASE } from "@/components/motion/tokens";
import { Button } from "@/components/ui/button";
import { Scribble } from "@/components/studio/Scribble";
import { PrintStack } from "@/components/studio/PrintStack";
import type { HeroCard } from "@/lib/hero-cards";

interface DBSettings {
  heroTitle?: string;
  heroSubtitle?: string;
}

/** Words in the introduction that get a highlighter swipe. */
const HIGHLIGHT = /(design|filmmaking|film-making|3D animation|animation|educational technology|EdTech|research|calligraphy|teaching)/gi;

/** The introduction with his disciplines marked as if with a highlighter pen. */
function Highlighted({ text }: { text: string }) {
  return (
    <>
      {text.split(HIGHLIGHT).map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="rounded-[0.2em] bg-transparent bg-[linear-gradient(104deg,transparent_0.2em,color-mix(in_srgb,var(--accent)_26%,transparent)_0.35em,color-mix(in_srgb,var(--accent)_18%,transparent)_92%,transparent)] px-[0.15em] text-foreground [box-decoration-break:clone]"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** His name in Devanagari, written in ink above the English one. */
const NAME_DEVANAGARI = "समीर सहस्रबुद्धे";

const delay = (ms: number) => ({ ["--enter-delay" as string]: `${ms}ms` });

/**
 * Which trait the hero is naming. Moves on every few seconds (long enough to
 * look at the print that comes up with it), holds while `held`, and can be
 * stepped by hand.
 */
function useRotatingIndex(length: number, held: boolean, ms = 4000) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduced || held || length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % length), ms);
    return () => clearInterval(id);
  }, [reduced, held, length, ms, index]);
  const next = useCallback(() => setIndex((i) => (i + 1) % Math.max(length, 1)), [length]);
  return [index, next] as const;
}

export default function HeroSection({
  settings,
  lead,
  cards,
}: {
  settings: DBSettings | null;
  /** A short plain-text introduction (the bio's opening, or the tagline). */
  lead: string;
  /** One print per trait, in the traits' order. */
  cards: HeroCard[];
}) {
  const [held, setHeld] = useState(false);
  const [index, next] = useRotatingIndex(cards.length, held);
  const reduced = useReducedMotion();
  const title = settings?.heroTitle || "Sameer Sahasrabudhe";
  const card = cards[index];
  const current = card?.trait ?? "";

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-16 md:pt-32 lg:flex lg:min-h-[min(100svh,50rem)] lg:items-center">
      <div className="absolute inset-0 -z-10 bg-graph opacity-60 mask-fade-radial" />
      <div className="absolute -top-40 -right-40 -z-10 size-[36rem] bg-glow opacity-70" />

      <div className="section-container grid items-center gap-16 lg:grid-cols-[1.25fr_1fr]">
        <div className="text-center lg:text-left">
          <p className="enter font-mono text-[0.72rem] tracking-[0.28em] text-muted uppercase" style={delay(0)}>
            {settings?.heroSubtitle || "Professor of Practice in Design · IIT Gandhinagar"}
          </p>

          {/* The name, written in ink. Hidden for now: remove "hidden" (and set the
              h1 below back to mt-1) to show it again. */}
          <svg viewBox="-4 0 652 150" aria-hidden className="mx-auto mt-6 hidden h-auto w-full max-w-[31rem] overflow-visible text-accent lg:mx-0">
            <text
              x="0"
              y="112"
              className="ink-write"
              style={{ fontFamily: "var(--font-tiro)", fontSize: 118 }}
              fill="currentColor"
              stroke="currentColor"
              strokeWidth={0}
            >
              {NAME_DEVANAGARI}
            </text>
          </svg>

          <h1 className="relative mt-5 font-heading text-hero font-normal text-heading">
            {/* The Devanagari name drawn above, as text, for search engines and screen readers. */}
            <span lang="hi" className="sr-only">
              {NAME_DEVANAGARI} ·{" "}
            </span>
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

          {/* Rotating trait, in the name's serif. All of them are read once to screen readers. */}
          <p
            className="enter mt-8 flex items-baseline justify-center gap-[0.3em] font-heading text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)] leading-none font-normal lg:justify-start"
            style={delay(800)}
          >
            <span className="text-muted">the</span>
            <span className="relative inline-grid text-accent">
              <span className="sr-only">{cards.map((c) => c.trait).join(", ")}</span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.a
                  key={current}
                  href={card?.traitHref}
                  aria-hidden
                  tabIndex={-1}
                  initial={reduced ? false : { opacity: 0, y: "0.4em", filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={reduced ? undefined : { opacity: 0, y: "-0.4em", filter: "blur(6px)" }}
                  transition={{ duration: 0.5, ease: EASE.enter }}
                  className="col-start-1 row-start-1 whitespace-nowrap decoration-2 underline-offset-8 hover:underline"
                >
                  {current}
                </motion.a>
              </AnimatePresence>
            </span>
          </p>

          <p
            className="enter mx-auto mt-7 max-w-xl font-heading text-[clamp(1.1rem,1rem+0.45vw,1.35rem)] leading-relaxed text-foreground/75 italic lg:mx-0"
            style={delay(950)}
          >
            <Highlighted text={lead} />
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

        {/* The desk: a pile of prints and a pencilled hint */}
        <div className="enter relative mx-auto grid place-items-center pt-6" style={delay(400)}>
          <div className="absolute inset-[-15%] -z-10 bg-glow" />
          <PrintStack cards={cards} index={index} onNext={next} onHold={setHeld} />
          <div className="pointer-events-none absolute top-[18%] -right-4 z-[70] hidden flex-col items-center sm:-right-32 sm:flex">
            <span className="font-hand text-2xl font-bold text-accent" style={{ rotate: "8deg" }}>
              flick me!
            </span>
            <Scribble shape="arrow" strokeWidth={2.5} delay={2200} className="h-10 w-14 rotate-[100deg]" />
          </div>
        </div>
      </div>
    </section>
  );
}
