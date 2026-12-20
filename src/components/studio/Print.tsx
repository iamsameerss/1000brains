// A print taped to the wall: a paper border, tape, an optional medium stamp
// and a pencilled caption. Used for design, 3D and calligraphy work.
import Link from "next/link";
import { cn } from "@/lib/utils";
import LoadingImg from "@/components/ui/LoadingImg";

export const TILTS = [-2.2, 1.5, -1.1, 2, -1.6, 0.8, 1.8, -2, 1.1, -0.7, 2.3, -1.4];
const TAPES = ["-top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]", "-top-3 -left-4 rotate-[-38deg]", "-top-3 -right-4 rotate-[36deg]"];

export function Print({
  href,
  index = 0,
  image,
  alt,
  stamp,
  caption,
  note,
  square,
  placeholder,
  children,
  className,
}: {
  href?: string;
  index?: number;
  image?: string;
  alt: string;
  stamp?: string;
  caption: React.ReactNode;
  note?: React.ReactNode;
  /** Crop the picture square; otherwise it keeps its own shape. */
  square?: boolean;
  /** Shown in place of a missing picture. */
  placeholder?: React.ReactNode;
  /** Extra lines under the caption. */
  children?: React.ReactNode;
  className?: string;
}) {
  const body = (
    <figure
      className="relative bg-paper p-2.5 pb-3 shadow-[0_10px_30px_var(--shadow-color),0_1px_3px_rgba(0,0,0,0.08)] transition-all duration-300 ease-out group-hover:z-10 group-hover:scale-[1.03] group-hover:rotate-0! group-hover:shadow-[0_24px_50px_var(--shadow-color)] group-focus-visible:ring-2 group-focus-visible:ring-ring md:p-3 md:pb-4"
      style={{ rotate: `${TILTS[index % TILTS.length]}deg` }}
    >
      <span className={cn("tape", TAPES[index % TAPES.length])} aria-hidden />
      <div className={cn("relative overflow-hidden bg-surface-alt", square && "aspect-square")}>
        {image ? (
          <LoadingImg
            src={image}
            alt={alt}
            loading="lazy"
            wrapperClassName={cn(square && "h-full")}
            minHeight={square ? "" : undefined}
            className={cn(
              "block w-full saturate-[0.85] sepia-[0.1] transition-all duration-500 group-hover:scale-105 group-hover:saturate-100 group-hover:sepia-0",
              square ? "h-full object-cover" : "h-auto",
            )}
          />
        ) : (
          <div className={cn("grid place-items-center text-accent/30", square ? "h-full" : "h-56")}>{placeholder}</div>
        )}
        {stamp && (
          <span className="absolute top-2 right-2 rotate-6 rounded-sm border-2 border-accent bg-paper/90 px-1.5 py-0.5 font-mono text-[0.6rem] font-bold tracking-[0.15em] text-accent uppercase">
            {stamp}
          </span>
        )}
      </div>
      <figcaption className="mt-2.5 px-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="line-clamp-2 font-hand text-[1.4rem] leading-tight font-bold text-ink">{caption}</span>
          {note && <span className="shrink-0 font-mono text-[0.65rem] text-muted">{note}</span>}
        </span>
        {children}
      </figcaption>
    </figure>
  );
  const cls = cn("group relative block break-inside-avoid outline-none", className);
  return href ? (
    <Link href={href} className={cls} aria-label={alt}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
