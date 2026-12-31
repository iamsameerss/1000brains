"use client";

// The EdTech Lab in the studio style: the learning cycle drawn on a blueprint,
// the Society pinned up as a memo, workshops on index cards and the research
// filed in manila folders with a rubber stamp for their status.
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import type { IResearch, Serialized } from "@/types";
import type { PageBlocks } from "@/lib/page-content";
import { itemPath, paperLink } from "@/lib/items";
import { cn } from "@/lib/utils";
import { PAIR_GRID, pairCell } from "@/lib/last-row";
import RichText from "@/components/ui/RichText";
import DynamicIcon from "@/components/ui/DynamicIcon";
import EmptyState from "@/components/ui/EmptyState";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { PageHero } from "@/components/studio/PageHero";
import { SectionHead } from "@/components/studio/SectionHead";
import { ShowMore } from "@/components/studio/ShowMore";
import { HandNote } from "@/components/studio/HandNote";

type ResearchItem = Serialized<IResearch>;

const PAPERS_SHOWN = 9;
const TILT = [-1.2, 0.8, -0.6, 1.1, -0.9, 0.5];
const STAMP_TONE = {
  published: "text-emerald-700 dark:text-emerald-400",
  funded: "text-amber-700 dark:text-amber-400",
  ongoing: "text-blue-700 dark:text-blue-400",
} as Record<string, string>;

const isExternal = (link: string) => !link.startsWith("/");

/** The header drawing: an engineering title block for the lab. */
function TitleBlock({ papers, workshops, steps }: { papers: number; workshops: number; steps: number }) {
  const rows = [
    ["Project", "The EdTech Lab"],
    ["Location", "IIT Gandhinagar"],
    ["Papers on file", String(papers)],
    ["Workshops run", String(workshops)],
    ["Cycle stages", String(steps)],
  ];
  return (
    <div className="bg-blueprint-grid relative mx-auto max-w-md rotate-[2deg] rounded-md p-6 text-white shadow-[0_30px_60px_var(--shadow-color)] lg:mr-0">
      <span className="tape -top-3 left-8 rotate-[-6deg]" aria-hidden />
      {/* A compass drawing */}
      <svg viewBox="0 0 200 120" className="mb-4 h-28 w-full" aria-hidden fill="none" stroke="currentColor">
        <circle cx="60" cy="60" r="44" strokeOpacity=".8" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="28" strokeOpacity=".4" strokeDasharray="4 4" />
        <path d="M16 60h88M60 16v88" strokeOpacity=".35" />
        <path d="M60 60 L96 34" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="3" fill="currentColor" />
        <rect x="128" y="22" width="56" height="56" strokeOpacity=".8" strokeWidth="1.5" />
        <path d="M128 22l56 56M184 22l-56 56" strokeOpacity=".3" />
        <path d="M128 92h56M128 88v8M184 88v8" strokeOpacity=".6" />
        <text x="148" y="106" fill="currentColor" stroke="none" fontSize="9" fontFamily="monospace" opacity=".7">
          1 : 1
        </text>
      </svg>
      <dl className="grid grid-cols-[auto_1fr] border border-white/50 font-mono text-[0.65rem] tracking-wider uppercase">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="border-r border-b border-white/30 px-2 py-1.5 text-white/55">{k}</dt>
            <dd className="border-b border-white/30 px-2 py-1.5 font-hand text-lg leading-none tracking-normal normal-case">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-right font-mono text-[0.55rem] tracking-[0.2em] text-white/50 uppercase">Sheet 01 of 04</p>
    </div>
  );
}

export default function EdtechLabView({ research: researchList, content }: { research: ResearchItem[]; content: PageBlocks }) {
  const { hero, lcm, society, workshops, research: researchHeading } = content;
  const workshopItems = workshops?.items ?? [];
  const lcmSteps = lcm.items ?? [];
  const [activeLCM, setActiveLCM] = useState(0);
  const [showAllPapers, setShowAllPapers] = useState(false);
  const visiblePapers = showAllPapers ? researchList : researchList.slice(0, PAPERS_SHOWN);
  const active = lcmSteps[activeLCM];

  return (
    <main className="flex-1 pt-24">
      <PageHero eyebrow={hero.eyebrow} title={hero.title} highlight={hero.highlight} subtitle={hero.subtitle} sheet="Lab 02">
        <TitleBlock papers={researchList.length} workshops={workshopItems.length} steps={lcmSteps.length} />
      </PageHero>

      {/* The learning cycle, on a blueprint */}
      {lcmSteps.length > 0 && (
        <section className="bg-blueprint-grid relative overflow-hidden py-14 text-white md:py-20">
          <div className="section-container">
            <SectionHead label="Framework · drawing A" title={lcm.title} highlight={lcm.highlight} subtitle={lcm.subtitle} light />

            <div className="flex flex-col items-center gap-14 lg:flex-row lg:items-start">
              {/* Interactive cycle diagram */}
              <ScrollReveal className="relative size-[300px] shrink-0 sm:size-[340px]">
                <svg viewBox="0 0 340 340" className="absolute inset-0 size-full" aria-hidden fill="none" stroke="currentColor">
                  <circle cx="170" cy="170" r="120" strokeOpacity=".55" strokeDasharray="6 5" />
                  <circle cx="170" cy="170" r="150" strokeOpacity=".15" />
                  <path d="M20 170h300M170 20v300" strokeOpacity=".12" />
                  {lcmSteps.map((_, i) => {
                    const a = ((i + 0.5) * 360) / lcmSteps.length - 90;
                    const r = (a * Math.PI) / 180;
                    const x = 170 + 120 * Math.cos(r);
                    const y = 170 + 120 * Math.sin(r);
                    return <path key={i} d={`M${x - 5} ${y - 5} L${x + 5} ${y} L${x - 5} ${y + 5}`} transform={`rotate(${a + 90} ${x} ${y})`} strokeWidth="1.5" strokeOpacity=".8" />;
                  })}
                </svg>
                {lcmSteps.map((step, i) => {
                  const angle = (i * 360) / lcmSteps.length - 90;
                  const rad = (angle * Math.PI) / 180;
                  const isActive = activeLCM === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-label={step.title}
                      aria-pressed={isActive}
                      onClick={() => setActiveLCM(i)}
                      className={cn(
                        "absolute grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center border-2 transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-white",
                        isActive
                          ? "scale-110 rotate-45 border-accent-light bg-accent text-white shadow-[0_0_0_6px_rgba(255,255,255,0.08)]"
                          : "border-dashed border-white/60 bg-blueprint text-white/80 hover:border-white hover:text-white",
                      )}
                      style={{ left: `${50 + (120 / 340) * 100 * Math.cos(rad)}%`, top: `${50 + (120 / 340) * 100 * Math.sin(rad)}%` }}
                    >
                      <DynamicIcon name={step.icon} className={cn("size-6 transition-transform duration-300", isActive && "-rotate-45")} />
                      <span className={cn("absolute -top-5 -left-4 font-mono text-[0.6rem] text-white/60", isActive && "-rotate-45")}>
                        {String.fromCharCode(65 + i)}
                      </span>
                    </button>
                  );
                })}
                <div className="absolute inset-0 grid place-items-center">
                  <div className="grid size-28 place-items-center rounded-full border border-white/40 p-3 text-center">
                    <span className="font-mono text-[0.62rem] leading-tight font-bold tracking-wider text-white/85 uppercase">{lcm.meta}</span>
                  </div>
                </div>
              </ScrollReveal>

              {/* Step details: spec notes beside the drawing */}
              <div className="w-full flex-1">
                {active && (
                  <div key={activeLCM} className="enter mb-8 border-l-2 border-accent-light pl-5">
                    <p className="font-mono text-[0.62rem] tracking-[0.2em] text-white/55 uppercase">
                      Detail {String.fromCharCode(65 + activeLCM)} · stage {activeLCM + 1} of {lcmSteps.length}
                    </p>
                    <p className="mt-1 font-hand text-4xl leading-none text-white">{active.title}</p>
                    {active.text && <p className="mt-3 max-w-xl leading-relaxed text-white/80">{active.text}</p>}
                  </div>
                )}
                <ol className="grid gap-3 sm:grid-cols-2">
                  {lcmSteps.map((step, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => setActiveLCM(i)}
                        aria-pressed={activeLCM === i}
                        className={cn(
                          "flex w-full items-center gap-3 border px-4 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white",
                          activeLCM === i ? "border-white bg-white/12" : "border-white/25 hover:border-white/60 hover:bg-white/5",
                        )}
                      >
                        <span className="font-mono text-xs text-white/55">{String.fromCharCode(65 + i)}.</span>
                        <span className="font-mono text-sm font-semibold tracking-wide uppercase">{step.title}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* The EdTech Society: a memo pinned to the board */}
      {(society.title || society.body) && (
        <section className="py-14 md:py-20">
          <div className="section-container">
            <ScrollReveal>
              <div className="relative mx-auto max-w-4xl -rotate-[0.8deg] bg-paper p-8 shadow-[0_24px_50px_var(--shadow-color)] md:p-12">
                <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-3deg]" aria-hidden />
                <div className="flex flex-col gap-8 md:flex-row md:items-start">
                  <div className="grid size-20 shrink-0 rotate-[-8deg] place-items-center rounded-full border-[3px] border-double border-accent text-accent">
                    <Users className="size-8" />
                  </div>
                  <div>
                    <p className="font-mono text-xs tracking-[0.25em] text-accent uppercase">Memo · to all members</p>
                    <h2 className="mt-2 font-heading text-headline font-bold text-heading">{society.title}</h2>
                    <RichText html={society.body} className="mt-4 max-w-2xl leading-relaxed text-muted" />
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Active learning workshops: index cards */}
      {(workshopItems.length > 0 || workshops?.body) && (
        <section className="relative py-14 md:py-20">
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
      )}

      {/* Research: the filing cabinet */}
      <section id="research" className="scroll-mt-28 bg-surface-alt py-14 md:py-20">
        <div className="section-container">
          <SectionHead
            label="Research · on file"
            title={researchHeading.title}
            highlight={researchHeading.highlight}
            subtitle={researchHeading.subtitle}
            action={researchList.length > 0 ? <HandNote tilt={3}>{researchList.length} folders in the cabinet</HandNote> : undefined}
          />

          {researchList.length === 0 && <EmptyState>Research will appear here soon.</EmptyState>}

          <ScrollReveal stagger={0.05} className="grid gap-x-7 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {visiblePapers.map((paper, i) => {
              const href = itemPath.paper(paper.slug);
              const link = paperLink(paper);
              return (
                <article key={paper._id} data-reveal className="group relative flex h-full flex-col pt-6">
                  {/* Folder tab */}
                  <span
                    className={cn(
                      "absolute top-0 h-7 w-28 rounded-t-lg bg-manila px-3 pt-1 font-mono text-[0.62rem] tracking-[0.2em] text-ink/70 uppercase",
                      i % 3 === 0 ? "left-4" : i % 3 === 1 ? "left-1/2 -translate-x-1/2" : "right-4",
                    )}
                  >
                    № {paper.year}
                  </span>
                  <div className="relative flex flex-1 flex-col rounded-lg rounded-tl-lg bg-manila p-6 text-ink shadow-[0_10px_28px_var(--shadow-color)] transition-transform duration-300 group-hover:-translate-y-1.5">
                    <span
                      className={cn("stamp absolute top-4 right-4 rotate-[8deg] opacity-80", STAMP_TONE[paper.status] ?? STAMP_TONE.ongoing)}
                    >
                      {paper.status === "funded" ? `Funded · ${paper.fundingSource}` : paper.status}
                    </span>
                    <h3 className="mt-8 font-heading text-lg leading-snug font-bold text-ink">
                      {href ? (
                        <Link href={href} className="text-inherit underline-offset-4 hover:text-accent hover:underline">
                          {paper.title}
                        </Link>
                      ) : (
                        paper.title
                      )}
                    </h3>
                    <p className="mt-2 font-hand text-lg leading-tight text-ink/75">{paper.authors.join(", ")}</p>
                    {paper.journal && <p className="mt-1 text-sm text-ink/60 italic">{paper.journal}</p>}
                    {paper.abstract && <RichText html={paper.abstract} className="rich-text-inline mt-3 line-clamp-3 text-xs leading-relaxed text-ink/65" />}
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
                      <ul className="flex flex-wrap gap-x-2 gap-y-1 font-mono text-[0.62rem] text-ink/55">
                        {paper.tags.map((tag) => (
                          <li key={tag}>#{tag}</li>
                        ))}
                      </ul>
                      {link && (
                        <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-hand text-xl text-accent-dark dark:text-accent-light">
                          read paper
                          <ArrowUpRight className="size-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </ScrollReveal>

          {researchList.length > PAPERS_SHOWN && (
            <ShowMore expanded={showAllPapers} total={researchList.length} onToggle={() => setShowAllPapers((v) => !v)} />
          )}
        </div>
      </section>
    </main>
  );
}
