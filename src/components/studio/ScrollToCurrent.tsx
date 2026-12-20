"use client";

import { useEffect, useRef } from "react";

/**
 * A horizontally scrolling list that brings its current item
 * (aria-current="page") into view, so on a phone the chosen tab is never
 * hidden off the edge. Only the list scrolls, never the page.
 */
export function ScrollToCurrent({ current, className, children }: { current: string; className?: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = list.current;
    const item = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !item || el.scrollWidth <= el.clientWidth) return;
    const box = el.getBoundingClientRect();
    const at = item.getBoundingClientRect();
    const left = el.scrollLeft + at.left - box.left - (box.width - at.width) / 2;
    el.scrollTo({ left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [current]);
  return (
    <ul ref={list} className={className}>
      {children}
    </ul>
  );
}
