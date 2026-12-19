// A film-leader countdown (3, 2, 1) that plays once when the page opens, then
// rests on "action". CSS only; under reduced motion it simply shows "action".
import { cn } from "@/lib/utils";

export function FilmLeader({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative grid size-28 place-items-center rounded-full bg-film text-[#f1e6d2] shadow-xl", className)}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.2" />
        <line x1="50" y1="2" x2="50" y2="98" stroke="currentColor" strokeOpacity=".35" />
        <line x1="2" y1="50" x2="98" y2="50" stroke="currentColor" strokeOpacity=".35" />
        <g className="leader-sweep">
          <path d="M50 50 L50 6 A44 44 0 0 1 94 50 Z" fill="currentColor" fillOpacity=".14" />
        </g>
      </svg>
      {[3, 2, 1].map((n, i) => (
        <span
          key={n}
          className="leader-num absolute font-heading text-5xl font-bold"
          style={{ animationDelay: `${i}s` }}
        >
          {n}
        </span>
      ))}
      <span className="leader-done absolute -rotate-6 font-hand text-2xl font-bold text-accent-light">action!</span>
    </div>
  );
}
