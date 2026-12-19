// "Show all / show fewer" for long lists, written by hand.
import { cn } from "@/lib/utils";
import { Scribble } from "@/components/studio/Scribble";

export function ShowMore({
  expanded,
  total,
  onToggle,
  className,
}: {
  expanded: boolean;
  total: number;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <div className={cn("mt-12 flex justify-center", className)}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="group relative px-3 py-1 font-hand text-2xl text-accent transition-colors hover:text-accent-dark focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {expanded ? "show fewer ↑" : `see all ${total} →`}
        <Scribble shape="underline" strokeWidth={3} className="absolute -bottom-1 left-2 h-3 w-[calc(100%-1rem)] opacity-70 transition-opacity group-hover:opacity-100" />
      </button>
    </div>
  );
}
