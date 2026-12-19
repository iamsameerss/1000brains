"use client";

// Source: Arc UI "in-view-title" (free tier), https://uiarc.dev/components/in-view-title,
// via the platform design system. Licence: MIT. Adapted: the words blur in one
// by one, the real text stays in the server HTML, static under reduced motion.
// `highlight` words get the terracotta-to-navy gradient.
import { Fragment, useRef } from "react";
import { useReveal } from "@/hooks/use-reveal";
import { EASE } from "@/components/motion/tokens";
import { cn } from "@/lib/utils";

export interface InViewTitleProps {
  text: string;
  /** Extra words shown after `text` in the accent gradient. */
  highlight?: string;
  /** Classes for the highlighted words; defaults to the accent gradient. */
  highlightClassName?: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
}

export function InViewTitle({ text, highlight, highlightClassName = "gradient-text", as: Tag = "h2", id, className }: InViewTitleProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const plain = text.split(" ").filter(Boolean);
  const bright = (highlight ?? "").split(" ").filter(Boolean);
  const total = plain.length + bright.length;
  useReveal(
    ref,
    { y: 10, blur: 8, duration: 0.8, stagger: Math.min(0.07, 0.45 / Math.max(total, 1)), ease: EASE.enter, amount: 0.45 },
    "[data-word]",
  );

  const words = [...plain.map((w) => ({ w, hi: false })), ...bright.map((w) => ({ w, hi: true }))];
  return (
    <Tag ref={ref} id={id} className={cn("text-balance", className)}>
      {words.map(({ w, hi }, i) => (
        <Fragment key={`${w}-${i}`}>
          <span data-word className={cn("inline-block", hi && cn(highlightClassName, "pb-[0.08em]"))}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
