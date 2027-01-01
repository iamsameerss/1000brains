// PhD scholars on name tags, on the Research page. The scholars are edited
// under Profile & settings.
import type { PageBlock } from "@/lib/page-content";
import { cn } from "@/lib/utils";
import { TRIO_GRID, trioCell } from "@/lib/last-row";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SectionHead } from "@/components/studio/SectionHead";

export type Scholar = { name: string; institution: string; topic?: string };

const TILT = [-1.4, 1, -0.7, 1.3, -1, 0.6];

export function ScholarsSection({ scholars: scholarsList, heading }: { scholars: Scholar[]; heading: PageBlock }) {
  if (scholarsList.length === 0) return null;

  return (
    <section id="scholars" className="scroll-mt-28 relative py-14 md:py-20">
      <div aria-hidden className="bg-dots absolute inset-0 opacity-50" />
      <div className="section-container relative">
        <SectionHead label="The lab family" title={heading.title} highlight={heading.highlight} subtitle={heading.subtitle} />
        <ScrollReveal stagger={0.08} className={cn("gap-8", scholarsList.length === 4 ? "grid sm:grid-cols-2 lg:grid-cols-4" : TRIO_GRID)}>
          {scholarsList.map((scholar, i) => (
            <article
              key={scholar.name || i}
              data-reveal
              className={cn(
                "flex flex-col overflow-hidden rounded-xl bg-paper shadow-[0_14px_34px_var(--shadow-color)] transition-transform duration-300 hover:rotate-0!",
                scholarsList.length !== 4 && trioCell(i, scholarsList.length),
              )}
              style={{ rotate: `${TILT[(i + 2) % TILT.length]}deg` }}
            >
              <div className="bg-accent px-5 pt-3 pb-2 text-center text-white">
                <p className="font-heading text-3xl leading-none font-black tracking-wider uppercase">Hello</p>
                <p className="font-mono text-[0.6rem] tracking-[0.3em] uppercase opacity-85">my name is</p>
              </div>
              <div className="flex-1 px-5 pt-4 pb-5 text-center">
                <p className="font-hand text-[2.1rem] leading-tight font-bold text-ink">{scholar.name}</p>
                {scholar.institution && <p className="mt-1 font-mono text-[0.65rem] tracking-[0.15em] text-accent uppercase">{scholar.institution}</p>}
                {scholar.topic && <p className="mt-3 text-sm leading-relaxed text-muted">{scholar.topic}</p>}
              </div>
              <div className="h-2 bg-accent" />
            </article>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
