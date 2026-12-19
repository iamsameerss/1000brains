"use client";

// Source: Arc UI "stats-band" count-up (free tier), https://uiarc.dev, via the platform
// design system. Licence: MIT. Adapted: the final number is in the server HTML (for
// screen readers, crawlers and no-JS); only a number still below the fold after
// hydration is reset to 0 and counts up once it scrolls in. Static under reduced motion.
import { animate, useInView } from "motion/react";
import { useEffect, useRef } from "react";
import { formatNumber } from "@/lib/utils";

export function CountUp({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const armed = useRef(false);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const final = `${formatNumber(value)}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || !digits.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    armed.current = true;
    digits.current.textContent = `0${suffix}`;
  }, [suffix]);

  useEffect(() => {
    const el = digits.current;
    if (!inView || !armed.current || !el) return;
    armed.current = false;
    const controls = animate(0, value, {
      duration: 2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = `${formatNumber(Math.round(v))}${suffix}`;
      },
    });
    return () => {
      controls.stop();
      el.textContent = final;
    };
  }, [inView, value, suffix, final]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{final}</span>
      <span aria-hidden className="inline-grid">
        {/* Holds the final width so the layout doesn't jump while counting. */}
        <span className="invisible col-start-1 row-start-1">{final}</span>
        <span ref={digits} className="col-start-1 row-start-1 tabular-nums">
          {final}
        </span>
      </span>
    </span>
  );
}
