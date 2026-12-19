import { cn } from "@/lib/utils";

/** A short handwritten note, slightly tilted, as if pencilled in the margin. */
export function HandNote({ children, className, tilt = -3 }: { children: React.ReactNode; className?: string; tilt?: number }) {
  return (
    <span className={cn("inline-block font-hand text-2xl leading-tight text-accent", className)} style={{ rotate: `${tilt}deg` }}>
      {children}
    </span>
  );
}
