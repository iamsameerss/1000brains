"use client";

// Source: beUI "scroll-reveal", https://beui.dev (registry: https://beui.dev/r/scroll-reveal.json),
// via the platform design system. Licence: MIT. Adapted: content is visible in the
// server HTML and static under prefers-reduced-motion. `stagger` reveals the
// direct [data-reveal] children one after another.
import { type ReactNode, useRef } from "react";
import { useReveal } from "@/hooks/use-reveal";
import { EASE } from "@/components/motion/tokens";

export interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  /** Seconds between [data-reveal] children; omit to reveal the whole block. */
  stagger?: number;
  className?: string;
}

export function ScrollReveal({ children, delay = 0, stagger, className }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(
    ref,
    { y: 16, blur: 8, duration: 0.6, delay, stagger, ease: EASE.enter, amount: 0.15 },
    stagger === undefined ? undefined : "[data-reveal]",
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
