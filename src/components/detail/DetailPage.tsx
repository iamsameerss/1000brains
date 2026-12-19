import Link from "next/link";
import { ChevronRight, ArrowLeft } from "lucide-react";
import SiteShell from "@/components/layout/SiteShell";

export type Crumb = { label: string; href: string };

/**
 * The page of a single item (a film, paper, talk, course or blog post):
 * breadcrumbs back through its category and section, then the item.
 */
export default function DetailPage({
  crumbs,
  eyebrow,
  title,
  subtitle,
  meta,
  children,
}: {
  /** Category, then section, e.g. Visual Narrative › Films Archive. */
  crumbs: Crumb[];
  eyebrow?: React.ReactNode;
  title: string;
  subtitle?: React.ReactNode;
  /** Small facts under the title: year, venue, platform… */
  meta?: React.ReactNode;
  children: React.ReactNode;
}) {
  const back = crumbs[crumbs.length - 1];

  return (
    <SiteShell>
      <main className="pt-24 flex-1">
        <article className="py-12 md:py-16 px-6">
          <div className="section-container max-w-4xl">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm font-body text-muted">
                {crumbs.map((crumb) => (
                  <li key={crumb.href} className="flex items-center gap-1.5">
                    <Link href={crumb.href} className="hover:text-accent transition-colors">
                      {crumb.label}
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden />
                  </li>
                ))}
                <li aria-current="page" className="text-foreground/80 line-clamp-1 max-w-[16rem] md:max-w-md">
                  {title}
                </li>
              </ol>
            </nav>

            <header className="mb-10">
              {eyebrow && <div className="text-accent text-sm font-body tracking-wider uppercase mb-3">{eyebrow}</div>}
              <h1 className="text-3xl md:text-5xl font-heading font-bold leading-tight mb-3">{title}</h1>
              {subtitle && <div className="text-lg text-muted font-body">{subtitle}</div>}
              {meta && <div className="flex flex-wrap items-center gap-2 mt-5">{meta}</div>}
            </header>

            {children}

            <div className="mt-14 pt-8 border-t border-[var(--border)]">
              <Link
                href={back.href}
                className="inline-flex items-center gap-2 text-sm font-body font-medium text-accent hover:gap-3 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to {back.label}
              </Link>
            </div>
          </div>
        </article>
      </main>
    </SiteShell>
  );
}

/** A small rounded fact shown under a detail page's title. */
export function MetaChip({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "accent" | "award" }) {
  const tones = {
    plain: "bg-[var(--surface-alt)] text-muted border-[var(--border)]",
    accent: "bg-accent/10 text-accent border-accent/20",
    award: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border font-body font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

/** An outbound action under an item (watch, read the paper, slides…). */
export function ActionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-body font-medium shadow-lg shadow-accent/20 hover:opacity-90 transition-opacity"
    >
      {children}
    </a>
  );
}
