"use client";

// Hero layout after the platform landing hero (badge eyebrow, line-by-line
// .enter-text headline, lead, CTAs, a visual over a faded grid). The trait
// orbit and the rotating word are our own. Everything is in the server HTML;
// motion only runs when the visitor hasn't asked for reduced motion.
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowRight, Brain } from "lucide-react";
import { TRAITS } from "@/types";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { EASE } from "@/components/motion/tokens";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DynamicIcon from "@/components/ui/DynamicIcon";
import CoverImage from "@/components/ui/CoverImage";

interface HeroTrait {
  name: string;
  icon: string;
}

interface DBSettings {
  heroTitle?: string;
  heroSubtitle?: string;
  profileImage?: string;
}

const delay = (ms: number) => ({ ["--enter-delay" as string]: `${ms}ms` });

/** Cycles through the trait names, one every few seconds. */
function useRotatingIndex(length: number, ms = 2400) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduced || length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % length), ms);
    return () => clearInterval(id);
  }, [reduced, length, ms]);
  return index;
}

function TraitOrbit({ traits, active, image, name }: { traits: HeroTrait[]; active: number; image?: string; name: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(30rem,88vw)]" aria-hidden>
      {/* Glow and rings */}
      <div className="absolute inset-[-12%] bg-glow" />
      <div className="absolute inset-[8%] rounded-full border border-dashed border-primary/20" />
      <div className="absolute inset-[24%] rounded-full border border-accent/25" />

      {/* Portrait, or a monogram until one is uploaded in Settings */}
      <div className="absolute inset-[29%] overflow-hidden rounded-full bg-gradient-to-br from-accent to-primary shadow-2xl shadow-accent/25 ring-8 ring-background">
        {image ? (
          <CoverImage src={image} alt="" />
        ) : (
          <div className="grid size-full place-items-center">
            <span className="font-heading text-[clamp(2.5rem,9vw,4.5rem)] font-bold tracking-tight text-white">{initials}</span>
            <Brain className="absolute right-[18%] bottom-[16%] size-[14%] text-white/50" />
          </div>
        )}
      </div>

      {/* Trait icons on a slowly turning ring; each icon turns back so it stays upright */}
      <div className="animate-orbit absolute inset-[8%]" style={{ ["--orbit-duration" as string]: "90s" }}>
        {traits.map((trait, i) => {
          const angle = (i / traits.length) * Math.PI * 2 - Math.PI / 2;
          const on = i === active;
          return (
            <div
              key={trait.name}
              className="absolute size-11 -translate-x-1/2 -translate-y-1/2 md:size-12"
              style={{ left: `${50 + 50 * Math.cos(angle)}%`, top: `${50 + 50 * Math.sin(angle)}%` }}
            >
              <div className="animate-orbit-reverse size-full" style={{ ["--orbit-duration" as string]: "90s" }}>
                <div
                  className={
                    "grid size-full place-items-center rounded-full border shadow-lg transition-all duration-500 " +
                    (on
                      ? "scale-115 border-accent bg-accent text-white shadow-accent/30"
                      : "border-card-border bg-surface text-primary shadow-[var(--shadow-color)]")
                  }
                >
                  <DynamicIcon name={trait.icon} className="size-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function HeroSection({
  traits,
  settings,
  lead,
}: {
  traits: HeroTrait[];
  settings: DBSettings | null;
  /** A short plain-text introduction (the bio's opening, or the tagline). */
  lead: string;
}) {
  const list = traits.length > 0 ? traits : TRAITS;
  const index = useRotatingIndex(list.length);
  const reduced = useReducedMotion();

  const title = settings?.heroTitle || "Sameer Sahasrabudhe";
  const [firstName, ...rest] = title.split(" ");
  const lastName = rest.join(" ");
  const current = list[index]?.name ?? "";

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-16 md:pt-36 lg:min-h-[100svh]">
      {/* Backdrop: a faded blueprint grid and two warm lights */}
      <div className="absolute inset-0 -z-10 bg-grid mask-fade-radial" />
      <div className="absolute -top-40 -right-40 -z-10 size-[36rem] bg-glow opacity-70" />
      <div
        className="absolute -bottom-48 -left-48 -z-10 size-[32rem] opacity-60"
        style={{ backgroundImage: "radial-gradient(closest-side, color-mix(in srgb, var(--primary) 22%, transparent), transparent)" }}
      />

      <div className="section-container grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
        <div className="text-center lg:text-left">
          <Badge variant="outline" className="enter mb-7 px-3.5 py-1.5 text-[0.8rem]" style={delay(0)}>
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            {settings?.heroSubtitle || "Professor of Practice in Design · IIT Gandhinagar"}
          </Badge>

          <h1 className="font-heading text-hero font-bold text-heading">
            <span className="enter-text block" style={delay(80)}>
              {firstName}
            </span>
            {lastName && (
              <span className="enter-text block gradient-text pb-[0.06em]" style={delay(180)}>
                {lastName}
              </span>
            )}
          </h1>

          {/* Rotating trait. The full list is announced once for screen readers. */}
          <p className="enter mt-6 flex flex-wrap items-baseline justify-center gap-x-3 font-heading text-[clamp(1.5rem,1.1rem+1.6vw,2.5rem)] font-semibold lg:justify-start" style={delay(320)}>
            <span className="text-muted italic">the</span>
            <span className="relative inline-grid text-accent">
              <span className="sr-only">{list.map((t) => t.name).join(", ")}</span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={current}
                  aria-hidden
                  initial={reduced ? false : { opacity: 0, y: "0.45em", filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={reduced ? undefined : { opacity: 0, y: "-0.45em", filter: "blur(8px)" }}
                  transition={{ duration: 0.5, ease: EASE.enter }}
                  className="col-start-1 row-start-1 whitespace-nowrap"
                >
                  {current}
                </motion.span>
              </AnimatePresence>
            </span>
          </p>

          <p className="enter mx-auto mt-6 max-w-xl font-body text-lead text-muted lg:mx-0" style={delay(420)}>
            {lead}
          </p>

          <div className="enter mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start" style={delay(520)}>
            <Button asChild size="xl">
              <Link href="#portfolio">
                Explore the work
                <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/about">About &amp; connect</Link>
            </Button>
          </div>
        </div>

        <div className="enter" style={delay(260)}>
          <TraitOrbit traits={list} active={index} image={settings?.profileImage} name={title} />
        </div>
      </div>

      <Link
        href="#traits"
        className="enter absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[0.7rem] tracking-[0.25em] text-muted uppercase hover:text-accent lg:flex"
        style={delay(900)}
      >
        Scroll
        <ArrowDown className="size-4 motion-safe:animate-bounce" />
      </Link>
    </section>
  );
}
