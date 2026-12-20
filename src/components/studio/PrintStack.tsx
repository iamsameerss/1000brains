"use client";

// A loose stack of prints of his work, like photos on a desk: one print per
// trait, so the print on top always shows the trait the hero is naming. The
// hero owns which trait that is (`index`); when it moves on, the top print
// flies off and tucks under the pile. Pull the top print sideways (mouse, pen
// or finger) to do the same by hand: it follows and tilts, and once pulled far
// enough it flies off and the hero moves to the next trait; otherwise it
// springs back. Clicking the top print (without dragging) opens that piece.
// A print is a photo when the work has a picture, or a card drawn in text when
// it has none (papers, talks, courses). Nothing moves by itself under reduced
// motion.
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { animate, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { GraduationCap, Play, RotateCcw, ScrollText, Ticket } from "lucide-react";
import type { HeroCard } from "@/lib/hero-cards";
import DynamicIcon from "@/components/ui/DynamicIcon";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

// Resting pose of each depth in the pile: rotation and offset. Deeper prints are not drawn.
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

const isExternal = (href: string) => /^https?:\/\//.test(href);

/** The picture area of a print: the photo, or the card drawn in text. */
function Face({ card }: { card: HeroCard }) {
  switch (card.variant) {
    case "photo":
      return (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- admin and WordPress images from any host */}
          <img src={card.image} alt="" draggable={false} className="pointer-events-none size-full object-cover" />
          {card.play && (
            <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-black/50 text-white backdrop-blur">
              <Play className="size-4 translate-x-px fill-current" />
            </span>
          )}
        </>
      );
    case "paper":
      // A journal page: ruled paper, the journal as a running head.
      return (
        <div className="bg-ruled flex size-full flex-col bg-[#fbf7ef] p-5 pt-12 text-[#1f2a44]" style={{ ["--rule" as string]: "1.6rem" }}>
          <ScrollText className="size-7 text-accent" />
          {card.eyebrow && <p className="mt-3 font-mono text-[0.62rem] tracking-[0.18em] text-[#1f2a44]/60 uppercase">{card.eyebrow}</p>}
          <p className="mt-2 line-clamp-4 font-heading text-lg leading-snug font-bold sm:line-clamp-6">{card.title}</p>
          {card.lines?.map((line) => (
            <p key={line} className="mt-auto truncate pt-2 text-xs text-[#1f2a44]/60 italic">
              {line}
            </p>
          ))}
        </div>
      );
    case "ticket":
      // An admission ticket, punched at the sides.
      return (
        <div className="relative flex size-full flex-col bg-accent p-5 pt-12 text-white">
          <span aria-hidden className="absolute top-1/2 -left-3 size-6 -translate-y-1/2 rounded-full bg-paper" />
          <span aria-hidden className="absolute top-1/2 -right-3 size-6 -translate-y-1/2 rounded-full bg-paper" />
          <div className="flex items-center gap-2 font-mono text-[0.62rem] tracking-[0.25em] uppercase opacity-85">
            <Ticket className="size-4" />
            Admit one · {card.eyebrow}
          </div>
          <p className="mt-4 line-clamp-4 font-hand text-[1.7rem] leading-[1.05] font-bold sm:line-clamp-5">{card.title}</p>
          <div className="mt-auto border-t border-dashed border-white/40 pt-3 text-xs leading-relaxed opacity-90">
            {card.lines?.map((line) => (
              <p key={line} className="truncate">
                {line}
              </p>
            ))}
          </div>
        </div>
      );
    case "course":
      // A chalkboard for the classroom.
      return (
        <div className="flex size-full flex-col bg-[#24392f] p-5 pt-12 text-[#f1ead9]">
          <GraduationCap className="size-8 text-accent-light" />
          {card.eyebrow && <p className="mt-3 font-mono text-[0.62rem] tracking-[0.25em] uppercase opacity-70">{card.eyebrow}</p>}
          <p className="mt-2 line-clamp-3 font-hand text-[1.8rem] leading-[1.05] font-bold sm:line-clamp-4">{card.title}</p>
          {card.lines?.[0] && <p className="mt-3 line-clamp-3 text-sm leading-relaxed opacity-75">{card.lines[0]}</p>}
          {card.lines?.[1] && <p className="mt-auto font-mono text-sm text-accent-light">{card.lines[1]}</p>}
        </div>
      );
    case "note":
      // A sticky note for work without a picture, or a trait with no work yet.
      return (
        <div className="flex size-full flex-col bg-[#f6d58e] p-5 pt-12 text-[#1f2a44]">
          <DynamicIcon name={card.icon} className="size-8 text-accent-dark" />
          <p className="mt-3 line-clamp-3 font-hand text-[1.8rem] leading-[1.05] font-bold">{card.title}</p>
          {card.lines?.map((line) => (
            <p key={line} className="mt-3 line-clamp-5 text-sm leading-relaxed text-[#1f2a44]/70">
              {line}
            </p>
          ))}
        </div>
      );
  }
}

function Print({ card }: { card: HeroCard }) {
  return (
    <>
      <div className="relative size-full overflow-hidden bg-surface-alt">
        <Face card={card} />
        <span className="absolute top-2.5 left-2.5 -rotate-6 rounded-sm border-2 border-accent bg-paper/90 px-1.5 py-0.5 font-mono text-[0.6rem] font-bold tracking-[0.15em] text-accent uppercase">
          {card.stamp}
        </span>
      </div>
      <figcaption className="absolute inset-x-3 bottom-2.5 truncate font-hand text-[1.45rem] leading-tight font-bold text-ink">
        {card.variant === "photo" ? card.title : `the ${card.trait}`}
      </figcaption>
    </>
  );
}

export function PrintStack({
  cards,
  index,
  onNext,
  onHold,
}: {
  cards: HeroCard[];
  /** The card that should be on top: the trait the hero is naming. */
  index: number;
  /** The visitor threw the top print away by hand. */
  onNext: () => void;
  /** The pointer is over the pile (or a print is being dragged): the hero holds still. */
  onHold: (held: boolean) => void;
}) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const count = cards.length;
  const [shown, setShown] = useState(index); // the card on top right now
  const busy = useRef(false); // a throw is in flight
  const dragged = useRef(false); // the last press moved the print

  // The top print's sideways pull; tilt and fade follow it.
  const x = useMotionValue(0);
  const rotate = useTransform(x, (v) => POSE[0].rotate + v / 14);
  const opacity = useTransform(x, [-420, -220, 0, 220, 420], [0, 1, 1, 1, 0]);

  /** Flies the top print off to one side, then shows `next` on top. */
  const throwTo = useCallback(
    (next: number, dir: number, byHand: boolean) => {
      if (busy.current) return;
      busy.current = true;
      void animate(x, dir * 460, { duration: reduced ? 0 : 0.32, ease: [0.4, 0, 1, 1] }).then(() => {
        flushSync(() => setShown(next));
        x.jump(0);
        busy.current = false;
        if (byHand) onNext();
      });
    },
    [x, reduced, onNext],
  );

  // The hero moved on to another trait: throw the top print to bring its card up.
  useEffect(() => {
    if (count > 0 && index !== shown) throwTo(index % count, 1, false);
  }, [index, shown, count, throwTo]);

  if (count === 0) return null;
  const top = cards[shown % count];
  const open = (href: string) => (isExternal(href) ? window.open(href, "_blank", "noopener,noreferrer") : router.push(href));

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const pulled = info.offset.x;
    if (Math.abs(pulled) > THROW || Math.abs(info.velocity.x) > FLING) {
      throwTo((shown + 1) % count, Math.sign(pulled || info.velocity.x) || 1, true);
    } else {
      void animate(x, 0, { type: "spring", stiffness: 420, damping: 30 });
    }
  };

  // The pile from the top down, as many as there are poses for.
  const depths = Array.from({ length: Math.min(count, POSE.length) }, (_, depth) => (shown + depth) % count);

  return (
    <div onPointerEnter={() => onHold(true)} onPointerLeave={() => onHold(false)} onFocus={() => onHold(true)} onBlur={() => onHold(false)}>
      <div className="relative h-[23rem] w-[17rem] sm:h-[26rem] sm:w-[19.5rem]">
        {depths.map((cardIndex, depth) => {
          const card = cards[cardIndex];
          const shadow = "absolute inset-0 bg-paper p-3 pb-14 shadow-[0_14px_36px_var(--shadow-color),0_1px_3px_rgba(0,0,0,0.12)] select-none";

          if (depth === 0) {
            return (
              <motion.figure
                key={cardIndex}
                className={`${shadow} cursor-grab active:cursor-grabbing`}
                style={{ x, rotate, opacity, zIndex: count + 1, touchAction: "pan-y" }}
                drag="x"
                dragMomentum={false}
                dragElastic={1}
                onDragStart={() => {
                  dragged.current = true;
                  onHold(true);
                }}
                onDragEnd={onDragEnd}
                onPointerDown={() => (dragged.current = false)}
                onTap={() => {
                  if (!dragged.current && !busy.current) open(card.href);
                }}
                whileHover={reduced ? undefined : { scale: 1.02 }}
              >
                <Print card={card} />
              </motion.figure>
            );
          }

          const pose = POSE[depth];
          return (
            <motion.figure
              key={cardIndex}
              aria-hidden
              className={shadow}
              style={{ zIndex: count - depth }}
              initial={false}
              animate={{ x: pose.x, y: pose.y, rotate: pose.rotate, scale: 0.97 }}
              transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26 }}
            >
              <Print card={card} />
            </motion.figure>
          );
        })}
        <span className="tape pointer-events-none -top-4 left-1/2 z-[60] -translate-x-1/2 -rotate-3" aria-hidden />
      </div>

      {/* A keyboard and screen-reader way through the pile */}
      <div className="mt-8 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => throwTo((shown + 1) % count, 1, true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/70 px-3 py-1.5 font-hand text-lg font-bold text-foreground/80 backdrop-blur hover:border-accent/50 hover:text-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" />
          next print
        </button>
        <Link
          href={top.href}
          target={isExternal(top.href) ? "_blank" : undefined}
          rel={isExternal(top.href) ? "noopener noreferrer" : undefined}
          className="max-w-[12rem] truncate font-hand text-lg font-bold text-accent hover:underline"
        >
          open “{top.title}”
        </Link>
      </div>
    </div>
  );
}
