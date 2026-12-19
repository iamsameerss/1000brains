"use client";

// The 1000brains logo, drawn as a little character:
//  - the brain sits in an ink blot that slowly changes shape, wobbles on hover
//    and fires a few "neuron" sparks;
//  - the zeros of "1000" are eyes whose pupils follow the pointer around the
//    page and blink now and then;
//  - "brains" is handwritten in terracotta with a pencilled underline.
// Under reduced motion it is the same drawing, standing still.
// If the admin sets a logo text that doesn't start with "10…", it falls back
// to plain lettering with the same blot and handwriting.
import { useEffect, useRef } from "react";
import Link from "next/link";
import { Brain } from "lucide-react";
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

export function Logo({ text, className }: { text: string; className?: string }) {
  const parts = parse(text);
  const rest = parts ? parts.rest : text;
  return (
    <Link href="/" aria-label={`${text}, home`} className={cn("group flex items-center gap-2.5 text-foreground", className)}>
      {/* Brain in a shifting ink blot, with sparks on hover */}
      <span className="relative grid size-10 shrink-0 place-items-center">
        <span className="logo-blot absolute inset-0 bg-accent shadow-md shadow-accent/30 transition-transform duration-300 group-hover:scale-110" />
        <Brain className="relative size-5 text-white transition-transform duration-300 group-hover:-rotate-12" />
        {[0, 1, 2].map((n) => (
          <span key={n} aria-hidden className="logo-spark absolute size-1.5 rounded-full bg-accent" style={{ ["--spark" as string]: n }} />
        ))}
      </span>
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
