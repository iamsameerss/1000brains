"use client";

// The 1000brains logo:
//  - the mark is a hand-drawn brain split down the middle, "where art meets
//    science": the left half is navy with circuit traces that signals run
//    along, the right half terracotta with brush strokes that keep painting
//    themselves, and a spark keeps crossing from one half to the other. On
//    hover the halves pull apart and an arc jumps the gap;
//  - the wordmark is set in the sans (Inter), like the menu links: the
//    number in navy, the word in terracotta, e.g. "1000" + "brains".
// Under reduced motion the mark is the same drawing, standing still.
import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** "1000brains" → ["1000", "brains"]: the leading number and the word after it. */
function split(text: string): [string, string] {
  const m = /^(\d+)\s*(.*)$/.exec(text.trim());
  return m ? [m[1], m[2]] : ["", text.trim()];
}

// The two hemispheres, in a 48×48 box, with a 2-unit gap down the middle.
const LEFT =
  "M23 8C19 5.2 12.8 6.4 10.8 10.6 6.8 11.2 4.6 15.2 6.3 18.6 3.2 21.2 3.3 26.4 6.4 28.7 5.4 32.8 8 36.8 12.2 37.2 13.8 40.8 18.8 42.2 23 39.6Z";
const RIGHT =
  "M25 8C29 5.2 35.2 6.4 37.2 10.6 41.2 11.2 43.4 15.2 41.7 18.6 44.8 21.2 44.7 26.4 41.6 28.7 42.6 32.8 40 36.8 35.8 37.2 34.2 40.8 29.2 42.2 25 39.6Z";
// Science: circuit traces ending in solder pads.
const TRACES = ["M23 14.5H16.5L13.5 17.5", "M23 23H10", "M23 31H17.5L14.5 34"];
const PADS: [number, number][] = [[13.5, 17.5], [10, 23], [14.5, 34]];
// Art: loose brush strokes.
const STROKES = ["M25.5 14C29.5 12 33 16.5 37.5 14", "M25.5 22.5C29.5 19 34.5 26.5 40.5 21.5", "M25.5 31C29.5 34 33 27.5 37 32.5"];

/** Whether the visitor is fine with motion; false until mounted, so the server and first render agree. */
function useMotion() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setOk(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return ok;
}

/** The split brain on its own, also used by the admin. Size it with className. */
export function BrainMark({ className }: { className?: string }) {
  const motion = useMotion();
  return (
    <svg viewBox="0 0 48 48" className={cn("size-11 shrink-0 overflow-visible transition-transform duration-300 group-hover:-rotate-6", className)} aria-hidden>
      {/* Science */}
      <g className="transition-transform duration-300 group-hover:-translate-x-[2px]">
        <path d={LEFT} className="fill-heading" />
        {TRACES.map((d) => (
          <path key={d} d={d} fill="none" className="stroke-paper" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {PADS.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={1.9} className="fill-heading stroke-paper" strokeWidth={1.4} />
        ))}
        {motion &&
          TRACES.map((d, i) => (
            <circle key={d} r={1.5} opacity={0} className="fill-accent-light">
              {/* a signal running in from the pad to the middle */}
              <animateMotion dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear" path={d} />
              <animate attributeName="opacity" dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.15;0.8;1" />
            </circle>
          ))}
      </g>
      {/* Art */}
      <g className="transition-transform duration-300 group-hover:translate-x-[2px]">
        <path d={RIGHT} className="fill-accent" />
        {STROKES.map((d, i) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            fill="none"
            className="logo-brush stroke-paper"
            strokeWidth={2.2 - i * 0.3}
            strokeLinecap="round"
            style={{ animationDelay: `${i * 0.45}s` }}
          />
        ))}
      </g>
      {/* A spark crossing from science to art */}
      {motion && (
        <circle r={1.3} opacity={0} className="fill-accent-light">
          <animateMotion dur="2.4s" repeatCount="indefinite" path="M21 23H28" keyTimes="0;1" keyPoints="0;1" calcMode="linear" />
          <animate attributeName="opacity" dur="2.4s" repeatCount="indefinite" values="0;0;1;0;0" keyTimes="0;0.3;0.4;0.5;1" />
        </circle>
      )}
      {/* On hover, an arc jumps the gap */}
      <path
        d="M25 12.5L22.4 19H25.8L22.6 26.5H25.6L23 34"
        fill="none"
        className="logo-arc stroke-accent-light"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ text, className, onClick }: { text: string; className?: string; onClick?: () => void }) {
  const [number, word] = split(text);
  return (
    <Link href="/" onClick={onClick} aria-label={`${text}, home`} className={cn("group flex items-center gap-2.5 text-foreground", className)}>
      <BrainMark />
      <span className="font-body text-[1.6rem] leading-none font-bold tracking-tight">
        {number && <span className="text-heading">{number}</span>}
        {word && <span className="text-accent">{word}</span>}
      </span>
    </Link>
  );
}
