"use client";

// A paper cube with his work on its faces, a nod to the 3D side of his practice.
// Pure CSS 3D (no WebGL): it turns slowly by itself and can be dragged round.
// Under reduced motion it rests at an angle and only moves when dragged.
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface CubeFace {
  image?: string;
  label: string;
}

const FACES = ["rotateY(0deg)", "rotateY(90deg)", "rotateY(180deg)", "rotateY(-90deg)", "rotateX(90deg)", "rotateX(-90deg)"];

export function WorkCube({ faces, className }: { faces: CubeFace[]; className?: string }) {
  const cube = useRef<HTMLDivElement>(null);
  const angle = useRef({ x: -18, y: 32 });

  useEffect(() => {
    const el = cube.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const apply = () => (el.style.transform = `rotateX(${angle.current.x}deg) rotateY(${angle.current.y}deg)`);
    apply();

    let dragging = false;
    let velocity = { x: 0, y: reduced ? 0 : 0.12 };
    let prev = { x: 0, y: 0 };
    let frame = 0;
    let visible = true;

    const tick = () => {
      if (!dragging) {
        angle.current.y += velocity.y;
        angle.current.x += velocity.x;
        // Let a flick settle back to the gentle spin.
        velocity = { x: velocity.x * 0.95, y: velocity.y * 0.95 + (reduced ? 0 : 0.12) * 0.05 };
        angle.current.x = Math.max(-60, Math.min(60, angle.current.x));
      }
      apply();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const down = (e: PointerEvent) => {
      dragging = true;
      prev = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev = { x: e.clientX, y: e.clientY };
      angle.current.y += dx * 0.45;
      angle.current.x = Math.max(-60, Math.min(60, angle.current.x - dy * 0.45));
      velocity = { x: -dy * 0.1, y: dx * 0.1 };
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const up = () => (dragging = false);

    // Only animate while on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    io.observe(el);

    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div className={cn("cube-scene relative size-[var(--cube)] [--cube:15rem] sm:[--cube:18rem]", className)}>
      <div
        ref={cube}
        role="img"
        aria-label={`A cube showing his work: ${faces.map((f) => f.label).join(", ")}`}
        className="cube relative size-full cursor-grab touch-none active:cursor-grabbing"
        style={{ transform: "rotateX(-18deg) rotateY(32deg)" }}
      >
        {FACES.map((rotate, i) => {
          const face = faces[i % Math.max(faces.length, 1)];
          return (
            <div
              key={rotate}
              className="cube-face overflow-hidden border-[6px] border-paper bg-paper shadow-[inset_0_0_40px_rgba(0,0,0,0.25)]"
              style={{ transform: `${rotate} translateZ(calc(var(--cube) / 2))` }}
            >
              {face?.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin images from any host; small, decorative
                <img src={face.image} alt="" draggable={false} className="size-full object-cover select-none" loading="eager" />
              ) : (
                <div className="grid size-full place-items-center bg-accent font-heading text-3xl font-bold text-white">{face?.label}</div>
              )}
              <span className="absolute bottom-1.5 left-2 rounded bg-black/55 px-1.5 py-0.5 font-hand text-lg leading-none text-white">{face?.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
