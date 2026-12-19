"use client";

// Hand-drawn strokes (underline, circle, arrow, star) that draw themselves once
// they scroll into view. The finished stroke is in the server HTML; it is only
// hidden after hydration, when still off screen, and never under reduced motion.
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const PATHS = {
  underline: { viewBox: "0 0 300 24", d: ["M4 15 C 60 6, 120 20, 180 11 S 270 8, 296 13"] },
  double: { viewBox: "0 0 300 30", d: ["M4 12 C 80 4, 200 18, 296 9", "M18 24 C 100 16, 210 26, 284 19"] },
  circle: {
    viewBox: "0 0 200 100",
    d: ["M110 8 C 40 4, 6 30, 10 55 C 14 85, 80 96, 130 90 C 185 82, 198 50, 180 28 C 165 10, 120 4, 70 12"],
  },
  arrow: { viewBox: "0 0 120 80", d: ["M6 10 C 30 60, 70 70, 108 60", "M92 46 L 110 60 L 90 72"] },
  star: { viewBox: "0 0 40 40", d: ["M20 3 L 24 16 L 37 17 L 27 25 L 31 37 L 20 30 L 9 37 L 13 25 L 3 17 L 16 16 Z"] },
} as const;

export type ScribbleShape = keyof typeof PATHS;

export function Scribble({
  shape = "underline",
  className,
  strokeWidth = 4,
  delay = 150,
}: {
  shape?: ScribbleShape;
  className?: string;
  strokeWidth?: number;
  /** Milliseconds to wait after it comes into view. */
  delay?: number;
}) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    el.setAttribute("data-armed", "");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        el.setAttribute("data-drawn", "");
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { viewBox, d } = PATHS[shape];
  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox={viewBox}
      preserveAspectRatio="none"
      fill="none"
      className={cn("scribble pointer-events-none overflow-visible text-accent", className)}
      style={{ ["--draw-delay" as string]: `${delay}ms` }}
    >
      {d.map((path) => (
        <path key={path} d={path} pathLength={1} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

/** Words with a hand-drawn mark under or around them. */
export function Marked({ children, shape = "underline", className }: { children: React.ReactNode; shape?: ScribbleShape; className?: string }) {
  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      <span className="relative z-[1]">{children}</span>
      {shape === "circle" ? (
        <Scribble shape="circle" strokeWidth={2.5} className="absolute -inset-x-[12%] -inset-y-[22%] h-[144%] w-[124%]" />
      ) : (
        <Scribble shape={shape} strokeWidth={4} className="absolute -bottom-[0.18em] left-0 h-[0.32em] w-full" />
      )}
    </span>
  );
}
