// Building blocks for admin screens: the page header and paper panels.
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

/** The top of an admin screen: what it is, what it edits and where that shows. */
export function AdminPageHeader({
  group,
  title,
  description,
  siteLink,
  actions,
}: {
  group?: string;
  title: string;
  description?: React.ReactNode;
  /** The public page this screen changes. */
  siteLink?: { label: string; href: string };
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-5 border-b border-dashed border-ink/15 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {group && <p className="mb-2 font-mono text-[0.65rem] tracking-[0.22em] text-accent uppercase">{group}</p>}
        <h1 className="font-heading text-3xl font-bold text-heading md:text-[2.1rem]">{title}</h1>
        {description && <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>}
        {siteLink && (
          <Link
            href={siteLink.href}
            target="_blank"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-accent dark:text-accent-light"
          >
            <ExternalLink className="size-3.5" />
            Shows on the site at {siteLink.label}
          </Link>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** A sheet of paper holding part of a screen. */
export function Panel({
  title,
  description,
  actions,
  tape,
  className,
  children,
}: {
  title?: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** A strip of tape across the top edge, for the studio feel. */
  tape?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("relative rounded-xl border border-ink/10 bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_var(--shadow-color)] md:p-7", className)}>
      {tape && <span aria-hidden className="tape -top-3 left-8 w-20 rotate-[-4deg]" />}
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-heading text-xl font-semibold text-heading">{title}</h2>}
            {description && <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

/** Shown when a list has nothing in it yet, with what to do next. */
export function EmptyNote({ icon, title, children, action }: { icon?: React.ReactNode; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="relative mx-auto max-w-lg -rotate-[0.6deg] rounded-sm border-2 border-dashed border-ink/20 bg-paper/80 px-8 py-12 text-center">
      <span aria-hidden className="tape -top-3 left-1/2 w-16 -translate-x-1/2 rotate-[3deg]" />
      {icon && <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-accent/10 text-accent">{icon}</div>}
      <p className="font-heading text-lg font-semibold text-heading">{title}</p>
      {children && <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
