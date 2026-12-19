// A section's heading on an inner page: a mono label, the title revealed word
// by word, and the subtitle pencilled underneath.
import { cn } from "@/lib/utils";
import { InViewTitle } from "@/components/motion/InViewTitle";

export function SectionHead({
  label,
  title,
  highlight,
  subtitle,
  center,
  light,
  action,
  className,
}: {
  label?: string;
  title?: string;
  highlight?: string;
  subtitle?: string;
  center?: boolean;
  /** For dark grounds (film, chalk, blueprint). */
  light?: boolean;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-12 flex flex-col gap-6 md:mb-16", center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between", className)}>
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        {label && <p className={cn("mb-3 font-mono text-xs tracking-[0.25em] uppercase", light ? "text-accent-light" : "text-accent")}>{label}</p>}
        <InViewTitle
          text={title ?? ""}
          highlight={highlight}
          highlightClassName={light ? "text-accent-light" : undefined}
          className={cn("font-heading text-headline font-bold", light ? "text-white" : "text-heading")}
        />
        {subtitle && <p className={cn("mt-2 font-hand text-2xl leading-tight", light ? "text-white/70" : "text-muted")}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
