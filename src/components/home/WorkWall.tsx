// "From the studio wall": his real work pinned up as prints, with tape,
// pencilled captions and a stamp for the medium. Pure server HTML and CSS.
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import type { WorkPiece } from "@/lib/studio";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { InViewTitle } from "@/components/motion/InViewTitle";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { HandNote } from "@/components/studio/HandNote";
import { Scribble } from "@/components/studio/Scribble";

const TILT = [-2.4, 1.6, -1.1, 2.2, -1.8, 0.9, 1.9, -2.1, 1.2, -0.8, 2.4, -1.5];
const TAPE = ["-top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]", "-top-3 -left-4 rotate-[-38deg]", "-top-3 -right-4 rotate-[36deg]"];

export default function WorkWall({ pieces }: { pieces: WorkPiece[] }) {
  if (pieces.length === 0) return null;
  return (
    <section id="work" className="relative scroll-mt-24 py-16 md:py-32">
      <div className="section-container">
        <div className="mb-16 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-4 font-mono text-xs tracking-[0.25em] text-accent uppercase">Selected work</p>
            <InViewTitle text="From the" highlight="studio wall" className="font-heading text-display font-bold text-heading" />
            <HandNote className="mt-3 ml-2" tilt={-2}>
              films, renders, ink &amp; paint — pinned up as they came
            </HandNote>
          </div>
          <Button asChild variant="outline" size="lg">
            <Link href="/visual-narrative">
              The full archive
              <ArrowRight />
            </Link>
          </Button>
        </div>

        <ScrollReveal stagger={0.05} className="columns-2 gap-5 md:columns-3 md:gap-7 lg:columns-4">
          {pieces.map((piece, i) => (
            <Link
              key={piece.href + i}
              data-reveal
              href={piece.href}
              className="group relative mb-8 block break-inside-avoid outline-none"
            >
              <figure
                className="relative bg-paper p-2.5 pb-3 shadow-[0_10px_30px_var(--shadow-color),0_1px_3px_rgba(0,0,0,0.08)] transition-all duration-300 ease-out group-hover:z-10 group-hover:scale-[1.04] group-hover:rotate-0! group-hover:shadow-[0_24px_50px_var(--shadow-color)] group-focus-visible:ring-2 group-focus-visible:ring-ring md:p-3 md:pb-4"
                style={{ rotate: `${TILT[i % TILT.length]}deg` }}
              >
                <span className={cn("tape", TAPE[i % TAPE.length])} aria-hidden />
                <div className="relative overflow-hidden bg-surface-alt">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin images from any host, shown at their own shape */}
                  <img
                    src={piece.image}
                    alt={piece.title}
                    loading="lazy"
                    className="block h-auto w-full saturate-[0.85] sepia-[0.12] transition-all duration-500 group-hover:scale-105 group-hover:saturate-100 group-hover:sepia-0"
                  />
                  {piece.kind === "Film" && (
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid size-12 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition-transform duration-300 group-hover:scale-110">
                        <Play className="size-5 translate-x-px fill-current" />
                      </span>
                    </span>
                  )}
                  <span className="absolute top-2 right-2 rotate-6 rounded-sm border-2 border-accent bg-paper/90 px-1.5 py-0.5 font-mono text-[0.6rem] font-bold tracking-[0.15em] text-accent uppercase">
                    {piece.kind}
                  </span>
                </div>
                <figcaption className="mt-2.5 flex items-baseline justify-between gap-2 px-0.5">
                  <span className="line-clamp-2 font-hand text-xl leading-tight font-bold text-ink">{piece.title}</span>
                  {piece.note && <span className="shrink-0 font-mono text-[0.65rem] text-muted">{piece.note}</span>}
                </figcaption>
              </figure>
            </Link>
          ))}
        </ScrollReveal>

        <div className="mt-6 flex justify-center">
          <Scribble shape="star" strokeWidth={2} className="size-7" />
        </div>
      </div>
    </section>
  );
}
