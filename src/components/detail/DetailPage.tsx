import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbs } from "@/lib/site";
import SiteShell from "@/components/layout/SiteShell";
import { TRAIT_TARGETS } from "@/lib/traits";
import { cn } from "@/lib/utils";
import { Scribble } from "@/components/studio/Scribble";

export type Crumb = { label: string; href: string };

/**
 * The page of a single item (a film, paper, talk, course or blog post), in the
 * studio style: the breadcrumbs as a file path, the title underlined by hand
 * and the item itself on a sheet of paper taped to the page.
 */
export default function DetailPage({
  crumbs,
  eyebrow,
  title,
  subtitle,
  meta,
  trait,
  path,
  jsonLd,
  children,
}: {
  /** Category, then section, e.g. Create › Films Archive. */
  crumbs: Crumb[];
  eyebrow?: React.ReactNode;
  title: string;
  subtitle?: React.ReactNode;
  /** Small facts under the title: year, venue, platform… */
  meta?: React.ReactNode;
  /** The trait this work belongs to: a tag that leads to the rest of it. */
  trait?: string;
  /** This page's address, for search engines' breadcrumb trail. */
  path?: string;
  /** What the page is about, for search engines (see lib/site.ts). */
  jsonLd?: object;
  children: React.ReactNode;
}) {
  const back = crumbs[crumbs.length - 1];

  // The breadcrumb trail for search engines: section links like
  // "/edtech-lab#research" are the same page as "/edtech-lab", so keep one.
  const trail: { name: string; path: string }[] = [];
  for (const crumb of [...crumbs.map((c) => ({ name: c.label, path: c.href.split("#")[0] })), ...(path ? [{ name: title, path }] : [])]) {
    if (trail.at(-1)?.path !== crumb.path) trail.push(crumb);
  }

  return (
    <SiteShell>
      <JsonLd data={[breadcrumbs(trail), ...(jsonLd ? [jsonLd] : [])]} />
      <main className="relative flex-1 pt-24">
        <div aria-hidden className="bg-graph mask-fade-b absolute inset-x-0 top-0 h-[28rem] opacity-60" />
        <article className="relative py-10 md:py-14">
          <div className="section-container max-w-4xl">
            <nav aria-label="Breadcrumb" className="enter mb-8">
              <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs tracking-wide text-muted">
                {crumbs.map((crumb) => (
                  <li key={crumb.href} className="flex items-center gap-1.5">
                    <Link href={crumb.href} className="hover:text-accent">
                      {crumb.label}
                    </Link>
                    <span aria-hidden className="text-accent">/</span>
                  </li>
                ))}
                <li aria-current="page" className="line-clamp-1 max-w-[16rem] text-foreground/80 md:max-w-md">
                  {title}
                </li>
              </ol>
            </nav>

            <header className="enter mb-12" style={{ ["--enter-delay" as string]: "80ms" }}>
              {eyebrow && <div className="mb-4 font-mono text-xs tracking-[0.22em] text-accent uppercase">{eyebrow}</div>}
              <h1 className="relative w-fit max-w-full font-heading text-[clamp(2.1rem,1.5rem+2.6vw,3.6rem)] leading-[1.08] font-bold text-balance text-heading">
                {title}
                <Scribble shape="underline" strokeWidth={4} className="absolute -bottom-3 left-0 h-4 w-[min(100%,18rem)]" />
              </h1>
              {subtitle && <div className="mt-6 text-lead text-muted">{subtitle}</div>}
              {(meta || trait) && (
                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  {trait && (
                    <Link
                      href={TRAIT_TARGETS[trait] ?? back.href}
                      className="inline-flex items-center rounded-sm border-2 border-accent bg-accent px-2.5 py-1 font-mono text-[0.7rem] tracking-wide text-white hover:bg-accent-dark"
                    >
                      {trait}
                    </Link>
                  )}
                  {meta}
                </div>
              )}
            </header>

            <div className="enter relative bg-paper px-6 py-9 shadow-[0_24px_50px_var(--shadow-color)] md:px-12 md:py-12" style={{ ["--enter-delay" as string]: "160ms" }}>
              <span className="tape -top-3 left-10 rotate-[-5deg]" aria-hidden />
              <span className="tape -top-3 right-10 rotate-[6deg]" aria-hidden />
              {children}
            </div>

            <div className="mt-12">
              <Link href={back.href} className="group relative inline-block font-hand text-2xl text-accent">
                <span className="inline-block transition-transform group-hover:-translate-x-1">←</span> back to {back.label}
                <Scribble shape="underline" strokeWidth={3} className="absolute -bottom-1 left-0 h-3 w-full opacity-60" />
              </Link>
            </div>
          </div>
        </article>
      </main>
    </SiteShell>
  );
}

/** A small fact shown under a detail page's title, as a tag or a stamp. */
export function MetaChip({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "accent" | "award" }) {
  const tones = {
    plain: "border-dashed border-ink/30 bg-paper text-muted",
    accent: "border-accent bg-accent/10 text-accent",
    award: "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-sm border-2 px-2.5 py-1 font-mono text-[0.7rem] tracking-wide", tones[tone])}>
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
      className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white! shadow-lg shadow-accent/25 transition-all hover:-translate-y-0.5 hover:bg-accent-dark"
    >
      {children}
    </a>
  );
}
