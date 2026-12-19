"use client";

// A loose stack of prints of his work, like photos on a desk. Pull the top
// print sideways (mouse, pen or finger): it follows and tilts, and once pulled
// far enough it flies off and tucks under the pile; otherwise it springs back.
// The pile shuffles by itself every few seconds, pausing while the pointer is
// over it. Clicking the top print (without dragging) opens that piece.
// Nothing moves by itself under reduced motion.
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { animate, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { Play, RotateCcw } from "lucide-react";
import type { WorkPiece } from "@/lib/studio";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

// Resting pose of each depth in the pile: rotation and offset.
const POSE = [
  { rotate: -3, x: 0, y: 0 },
  { rotate: 6, x: 18, y: 8 },
  { rotate: -9, x: -20, y: 14 },
  { rotate: 11, x: 26, y: 20 },
  { rotate: -13, x: -28, y: 24 },
  { rotate: 4, x: 6, y: 28 },
];
const THROW = 120; // px pulled before a print is thrown
const FLING = 600; // px/s flick speed that also throws it

function Print({ piece }: { piece: WorkPiece }) {
  return (
    <>
      <div className="relative size-full overflow-hidden bg-surface-alt">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin images from any host */}
        <img src={piece.image} alt="" draggable={false} className="pointer-events-none size-full object-cover" />
        {piece.kind === "Film" && (
          <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-black/50 text-white backdrop-blur">
            <Play className="size-4 translate-x-px fill-current" />
          </span>
        )}
        <span className="absolute top-2.5 left-2.5 -rotate-6 rounded-sm border-2 border-accent bg-paper/90 px-1.5 py-0.5 font-mono text-[0.6rem] font-bold tracking-[0.15em] text-accent uppercase">
          {piece.kind}
        </span>
      </div>
      <figcaption className="absolute inset-x-3 bottom-2.5 truncate font-hand text-[1.45rem] leading-tight font-bold text-ink">
        {piece.title}
      </figcaption>
    </>
  );
}

export function PrintStack({ pieces }: { pieces: WorkPiece[] }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [order, setOrder] = useState(() => pieces.map((_, i) => i));
  const [paused, setPaused] = useState(false);
  const busy = useRef(false); // a throw is in flight
  const dragged = useRef(false); // the last press moved the print

  // The top print's sideways pull; tilt and fade follow it.
  const x = useMotionValue(0);
  const rotate = useTransform(x, (v) => POSE[0].rotate + v / 14);
  const opacity = useTransform(x, [-420, -220, 0, 220, 420], [0, 1, 1, 1, 0]);

  /** Flies the top print off to one side, then tucks it under the pile. */
  const throwTop = useCallback(
    (dir: number) => {
      if (busy.current) return;
      busy.current = true;
      void animate(x, dir * 460, { duration: reduced ? 0 : 0.32, ease: [0.4, 0, 1, 1] }).then(() => {
        flushSync(() => setOrder((o) => [...o.slice(1), o[0]]));
        x.jump(0);
        busy.current = false;
      });
    },
    [x, reduced],
  );

  // Gentle self-shuffle until someone is interacting with the pile.
  useEffect(() => {
    if (reduced || paused || pieces.length < 2) return;
    const id = window.setInterval(() => throwTop(1), 4000);
    return () => window.clearInterval(id);
  }, [reduced, paused, throwTop, pieces.length]);

  if (pieces.length === 0) return null;
  const top = pieces[order[0]];

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const pulled = info.offset.x;
    if (Math.abs(pulled) > THROW || Math.abs(info.velocity.x) > FLING) {
      throwTop(Math.sign(pulled || info.velocity.x) || 1);
    } else {
      void animate(x, 0, { type: "spring", stiffness: 420, damping: 30 });
    }
  };

  return (
    <div onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
      <div className="relative h-[23rem] w-[17rem] sm:h-[26rem] sm:w-[19.5rem]">
        {order.map((pieceIndex, depth) => {
          const piece = pieces[pieceIndex];
          const shadow = "absolute inset-0 bg-paper p-3 pb-14 shadow-[0_14px_36px_var(--shadow-color),0_1px_3px_rgba(0,0,0,0.12)] select-none";

          if (depth === 0) {
            return (
              <motion.figure
                key={pieceIndex}
                className={`${shadow} cursor-grab active:cursor-grabbing`}
                style={{ x, rotate, opacity, zIndex: pieces.length + 1, touchAction: "pan-y" }}
                drag="x"
                dragMomentum={false}
                dragElastic={1}
                onDragStart={() => {
                  dragged.current = true;
                  setPaused(true);
                }}
                onDragEnd={onDragEnd}
                onPointerDown={() => (dragged.current = false)}
                onTap={() => {
                  if (!dragged.current && !busy.current) router.push(piece.href);
                }}
                whileHover={reduced ? undefined : { scale: 1.02 }}
              >
                <Print piece={piece} />
              </motion.figure>
            );
          }

          const pose = POSE[depth % POSE.length];
          return (
            <motion.figure
              key={pieceIndex}
              aria-hidden
              className={shadow}
              style={{ zIndex: pieces.length - depth }}
              initial={false}
              animate={{ x: pose.x, y: pose.y, rotate: pose.rotate, scale: 0.97 }}
              transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26 }}
            >
              <Print piece={piece} />
            </motion.figure>
          );
        })}
        <span className="tape pointer-events-none -top-4 left-1/2 z-[60] -translate-x-1/2 -rotate-3" aria-hidden />
      </div>

      {/* A keyboard and screen-reader way through the pile */}
      <div className="mt-8 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => throwTop(1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/70 px-3 py-1.5 font-hand text-lg font-bold text-foreground/80 backdrop-blur hover:border-accent/50 hover:text-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" />
          next print
        </button>
        <Link href={top.href} className="max-w-[12rem] truncate font-hand text-lg font-bold text-accent hover:underline">
          open “{top.title}”
        </Link>
      </div>
    </div>
  );
}
