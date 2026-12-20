"use client";

// The 1000brains logo, drawn as a little character:
//  - the mark is a hand-drawn brain split down the middle, "where art meets
//    science": the left half is navy with circuit traces that signals run
//    along, the right half terracotta with brush strokes that keep painting
//    themselves, and a spark keeps crossing from one half to the other. On
//    hover the halves pull apart and an arc jumps the gap;
//  - the zeros of "1000" are eyes whose pupils follow the pointer around the
//    page and blink now and then;
//  - "brains" is handwritten in terracotta with a pencilled underline.
// Under reduced motion it is the same drawing, standing still.
// If the admin sets a logo text that doesn't start with "10…", it falls back
// to plain lettering with the same blot and handwriting.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** "1000brains" → { one: "1", zeros: 3, rest: "brains" }; null if it isn't 1 + zeros. */
function parse(text: string) {
  const m = /^1(0+)(.*)$/.exec(text.trim());
  return m ? { zeros: Math.min(m[1].length, 4), rest: m[2].trim() } : null;
}

function Eyes({ count }: { count: number }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pupils = Array.from(svg.querySelectorAll<SVGCircleElement>("[data-pupil]"));
    let frame = 0;
    let target = { x: 0, y: 0 };

    const look = () => {
      frame = 0;
      for (const pupil of pupils) {
        const eye = pupil.previousElementSibling as SVGEllipseElement;
        const box = eye.getBoundingClientRect();
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        const angle = Math.atan2(target.y - cy, target.x - cx);
        const dist = Math.min(1, Math.hypot(target.x - cx, target.y - cy) / 160);
        pupil.style.transform = `translate(${Math.cos(angle) * 3.6 * dist}px, ${Math.sin(angle) * 5 * dist}px)`;
      }
    };
    const onMove = (e: PointerEvent) => {
      target = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(look);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // A "1" in the heading serif, then each zero as an eye.
  const width = 15 + count * 19;
  return (
    <svg ref={ref} viewBox={`0 0 ${width} 30`} className="h-[1.45rem] w-auto overflow-visible" aria-hidden>
      <text x="0" y="25" className="fill-heading font-heading" style={{ fontSize: 31, fontWeight: 700 }}>
        1
      </text>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} className="logo-eye" style={{ transformOrigin: `${24 + i * 19}px 15px`, animationDelay: `${i * 0.06}s` }}>
          <ellipse cx={24 + i * 19} cy={15} rx={7.2} ry={10.5} className="fill-paper stroke-heading" strokeWidth={3} />
          <circle data-pupil cx={24 + i * 19} cy={16} r={3.1} className="fill-heading transition-transform duration-150 ease-out" />
        </g>
      ))}
    </svg>
  );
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

export function Logo({ text, className }: { text: string; className?: string }) {
  const parts = parse(text);
  const rest = parts ? parts.rest : text;
  return (
    <Link href="/" aria-label={`${text}, home`} className={cn("group flex items-center gap-2.5 text-foreground", className)}>
      <BrainMark />
      <span className="flex items-end gap-0.5">
        {parts ? <Eyes count={parts.zeros} /> : null}
        {rest && (
          <span className="relative -mb-0.5 -rotate-3 font-hand text-[1.75rem] leading-none font-bold text-accent">
            {rest}
            <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-1.5 w-full text-accent/60" aria-hidden>
              <path d="M2 5 C 30 2, 60 7, 98 3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </span>
        )}
      </span>
    </Link>
  );
}
