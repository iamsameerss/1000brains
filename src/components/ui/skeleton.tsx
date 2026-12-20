// Loading placeholders shared by the site and the admin. The sweep comes from
// the .skeleton class in globals.css and stops when motion is reduced.
import { cn } from "@/lib/utils";

/** One placeholder bar. Size and shape it with className. */
export function Bone({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden className={cn("skeleton block", className)} style={style} />;
}

/** Tells screen readers something is loading and hides the bars from them. */
export function Loading({ label = "Loading…", className, children }: { label?: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
