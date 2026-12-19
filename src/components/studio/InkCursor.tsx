"use client";

// A soft trail of ink that follows the mouse, thinning as it fades, like a
// brush lifting off paper. Mouse and pen only (not touch), off under reduced
// motion, and drawn on one canvas that ignores the pointer.
import { useEffect, useRef } from "react";

interface Dot {
  x: number;
  y: number;
  life: number;
  size: number;
}

export function InkCursor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const dots: Dot[] = [];
    let last: { x: number; y: number } | null = null;
    let frame = 0;
    const colour = () => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#C47344";
    let ink = colour();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const p = { x: e.clientX, y: e.clientY };
      if (last) {
        const dist = Math.hypot(p.x - last.x, p.y - last.y);
        const steps = Math.min(Math.ceil(dist / 4), 24);
        for (let i = 1; i <= steps; i++) {
          // Faster strokes come out thinner, like a quick brush.
          dots.push({ x: last.x + ((p.x - last.x) * i) / steps, y: last.y + ((p.y - last.y) * i) / steps, life: 1, size: Math.max(1.2, 5 - dist / 18) });
        }
      }
      last = p;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onLeave = () => (last = null);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.life -= 0.035;
        if (d.life <= 0) {
          dots.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = d.life * 0.55;
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * d.life, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = dots.length ? requestAnimationFrame(draw) : 0;
    };

    const themeObserver = new MutationObserver(() => (ink = colour()));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[65] size-full" />;
}
