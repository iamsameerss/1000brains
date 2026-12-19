'use client';

// Source: platform design system (packages/ui/src/hooks), adapted from beUI / Arc UI reveal patterns. Licence: MIT.

import { animate } from 'motion/mini';
import { type RefObject, useEffect } from 'react';

export interface RevealOptions {
  /** Slide distance in px. */
  y: number;
  /** Starting blur in px. */
  blur: number;
  /** Seconds. */
  duration: number;
  delay?: number;
  /** Seconds between targets. */
  stagger?: number;
  ease: readonly [number, number, number, number];
  /** How much of the container must be visible, 0-1. */
  amount: number;
}

/**
 * Reveals elements once, when their container scrolls into view.
 *
 * The server always renders the final, visible state. Elements are hidden only
 * after hydration, only when they are still below the fold, and never under
 * prefers-reduced-motion. So no-JS visitors, crawlers and LCP are unaffected.
 */
export function useReveal(
  container: RefObject<HTMLElement | null>,
  { y, blur, duration, delay = 0, stagger = 0, ease, amount }: RevealOptions,
  /** Elements to animate inside the container. Omit to animate the container. */
  targetSelector?: string,
) {
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (root.getBoundingClientRect().top < window.innerHeight) return;

    const targets = targetSelector
      ? Array.from(root.querySelectorAll<HTMLElement>(targetSelector))
      : [root];
    const hidden = { opacity: '0', transform: `translateY(${y}px)`, filter: `blur(${blur}px)` };
    const reset = () => {
      for (const el of targets) {
        el.style.removeProperty('opacity');
        el.style.removeProperty('transform');
        el.style.removeProperty('filter');
      }
    };
    for (const el of targets) Object.assign(el.style, hidden);

    let cancelled = false;
    let running: ReturnType<typeof animate>[] = [];
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        running = targets.map((el, index) =>
          animate(
            el,
            {
              opacity: [0, 1],
              transform: [hidden.transform, 'translateY(0px)'],
              filter: [hidden.filter, 'blur(0px)'],
            },
            { duration, delay: delay + index * stagger, ease: [...ease] },
          ),
        );
        void Promise.all(running.map((animation) => animation.finished)).then(() => {
          if (!cancelled) reset();
        });
      },
      { threshold: amount },
    );
    observer.observe(root);

    return () => {
      cancelled = true;
      observer.disconnect();
      for (const animation of running) animation.cancel();
      reset();
    };
  }, [container, targetSelector, y, blur, duration, delay, stagger, ease, amount]);
}
