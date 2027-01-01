// Active learning workshops as index cards, on the Teach page. Nothing shows
// until the admin adds an introduction or a workshop.
import { ArrowUpRight } from "lucide-react";
import type { PageBlock } from "@/lib/page-content";
import { cn } from "@/lib/utils";
import { PAIR_GRID, pairCell } from "@/lib/last-row";
import RichText from "@/components/ui/RichText";
import DynamicIcon from "@/components/ui/DynamicIcon";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SectionHead } from "@/components/studio/SectionHead";

const TILT = [-1.2, 0.8, -0.6, 1.1, -0.9, 0.5];
const isExternal = (link: string) => !link.startsWith("/");

export function WorkshopsSection({ workshops }: { workshops: PageBlock }) {
  const workshopItems = workshops.items ?? [];
  if (workshopItems.length === 0 && !workshops.body) return null;

  return (
    <section id="workshops" className="scroll-mt-28 relative py-14 md:py-20">
      <div aria-hidden className="bg-dots absolute inset-0 opacity-50" />
      <div className="section-container relative">
        <SectionHead label="Workshops" title={workshops.title} highlight={workshops.highlight} subtitle={workshops.subtitle} />
        {workshops.body && <RichText html={workshops.body} className="mb-12 max-w-3xl leading-relaxed text-muted" />}
    
        <ScrollReveal stagger={0.07} className={cn("gap-8", PAIR_GRID)}>
          {workshopItems.map((item, i) => (
            <article
              key={item.title || i}
              data-reveal
              className={cn(
                "bg-ruled group relative flex flex-col bg-paper p-6 pt-5 shadow-[0_14px_34px_var(--shadow-color)] transition-transform duration-300 hover:rotate-0! md:p-8",
                pairCell(i, workshopItems.length),
              )}
              style={{ rotate: `${TILT[i % TILT.length]}deg`, ["--rule" as string]: "1.9rem" }}
            >
              <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-accent/70" />
              <div className="flex items-center justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-accent/10 text-accent">
                  <DynamicIcon name={item.icon || "Users"} className="size-5" />
                </span>
                {item.meta && <span className="font-mono text-[0.65rem] tracking-[0.15em] text-muted uppercase">{item.meta}</span>}
              </div>
              <h3 className="mt-4 font-hand text-[2rem] leading-none font-bold text-ink">{item.title}</h3>
              {item.text && <p className="mt-3 text-sm leading-[1.9rem] whitespace-pre-line text-muted">{item.text}</p>}
              {item.link && (
                <a
                  href={item.link}
                  target={isExternal(item.link) ? "_blank" : undefined}
                  rel={isExternal(item.link) ? "noopener noreferrer" : undefined}
                  className="mt-auto inline-flex w-fit items-center gap-1 pt-4 font-hand text-xl text-accent"
                >
                  learn more
                  <ArrowUpRight className="size-4" />
                </a>
              )}
            </article>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
