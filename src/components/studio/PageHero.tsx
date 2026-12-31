// The header of an inner page: a mono slate, the title with its highlighted
// words underlined by hand, the subtitle and an optional pencilled note. The
// page brings its own artwork (a film strip, a blueprint, a record...) as
// children, shown beside the words on large screens.
import { cn } from "@/lib/utils";
import { Marked } from "@/components/studio/Scribble";
import { Highlighted } from "@/components/studio/Highlighted";
import { HandNote } from "@/components/studio/HandNote";

export function PageHero({
  eyebrow,
  title,
  highlight,
  subtitle,
  note,
  sheet,
  children,
  className,
}: {
  eyebrow?: string;
  title?: string;
  highlight?: string;
  subtitle?: string;
  /** A handwritten aside under the subtitle. */
  note?: string;
  /** A short label for the slate, such as "Reel 01". */
  sheet?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden pt-10 pb-10 md:pt-14 md:pb-16", className)}>
      <div aria-hidden className="bg-graph mask-fade-b absolute inset-x-0 top-0 h-[70%] opacity-60" />
      <div className={cn("section-container relative grid items-center gap-12", children && "lg:grid-cols-[1.05fr_0.95fr]")}>
        <div className="enter">
          {(eyebrow || sheet) && (
            <p className="mb-5 flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.22em] text-accent uppercase">
              {sheet && <span className="rounded-sm border border-current px-1.5 py-0.5 text-[0.62rem]">{sheet}</span>}
              {eyebrow}
            </p>
          )}
          <h1 className="font-heading text-display font-bold text-balance text-heading">
            {title}
            {title && highlight ? " " : null}
            {highlight && <Marked className="gradient-text pb-[0.08em]">{highlight}</Marked>}
          </h1>
          {subtitle && <p className="mt-6 max-w-2xl text-lead leading-relaxed text-muted"><Highlighted text={subtitle} /></p>}
          {note && (
            <HandNote className="mt-5 ml-1" tilt={-2}>
              {note}
            </HandNote>
          )}
        </div>
        {children && <div className="enter relative" style={{ ["--enter-delay" as string]: "180ms" }}>{children}</div>}
      </div>
    </section>
  );
}
