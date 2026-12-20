"use client";

// Interdisciplinary in the studio style: a record you can play in the header,
// the percussion story as a record sleeve's liner notes, the intersections as
// paper scraps added together, and talks as event tickets.
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ITalk, Serialized } from "@/types";
import type { PageBlocks } from "@/lib/page-content";
import { formatTalkDate, itemPath } from "@/lib/items";
import { cn } from "@/lib/utils";
import RichText from "@/components/ui/RichText";
import DynamicIcon from "@/components/ui/DynamicIcon";
import EmptyState from "@/components/ui/EmptyState";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { PageHero } from "@/components/studio/PageHero";
import { SectionHead } from "@/components/studio/SectionHead";
import { ShowMore } from "@/components/studio/ShowMore";
import { VinylRecord } from "@/components/studio/VinylRecord";

type TalkItem = Serialized<ITalk>;

const TALKS_SHOWN = 6;
const TYPE_INK: Record<string, string> = {
  keynote: "text-amber-700 dark:text-amber-400",
  workshop: "text-blue-700 dark:text-blue-400",
  panel: "text-emerald-700 dark:text-emerald-400",
  "guest-lecture": "text-purple-700 dark:text-purple-400",
};
const SCRAPS = [
  "bg-[#f6d58e] text-ink dark:bg-[#4a4220]",
  "bg-primary text-white",
  "bg-accent text-white",
  "bg-[#cfe0d0] text-ink dark:bg-[#24402c]",
];
/** Description text per scrap: softer ink on the pale scraps in light theme, as on the Learner Voices notes. */
const SCRAP_TEXT = ["text-ink/65 dark:text-ink/85", "text-white/85", "text-white/85", "text-ink/65 dark:text-ink/85"];
const TORN =
  "[clip-path:polygon(0_3%,8%_0,20%_4%,35%_0,52%_3%,70%_0,86%_4%,100%_1%,99%_97%,84%_100%,66%_96%,48%_100%,30%_96%,12%_100%,0_97%)]";

/** Equaliser bars that bounce, for the liner notes. */
function Bars() {
  return (
    <div aria-hidden className="flex h-16 items-end gap-1">
      {Array.from({ length: 22 }).map((_, i) => (
        <span
          key={i}
          className="w-1.5 rounded-full bg-gradient-to-t from-white/70 to-white origin-bottom motion-safe:animate-[eq_1.2s_ease-in-out_infinite_alternate]"
          style={{ height: `${20 + Math.abs(Math.sin(i * 0.7)) * 44}px`, animationDelay: `${(i % 7) * 0.12}s`, animationDuration: `${1 + (i % 4) * 0.25}s` }}
        />
      ))}
    </div>
  );
}

export default function InterdisciplinaryView({ talks, content }: { talks: TalkItem[]; content: PageBlocks }) {
  const [showAllTalks, setShowAllTalks] = useState(false);
  const visibleTalks = showAllTalks ? talks : talks.slice(0, TALKS_SHOWN);
  const { hero, percussion, intersections, talks: talksHeading, archive } = content;
  const intersectionItems = intersections.items ?? [];

  return (
    <main className="flex-1 pt-24">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        highlight={hero.highlight}
        subtitle={hero.subtitle}
        sheet="Track 04"
        note="psst — tap the record ♪"
      >
        <VinylRecord />
      </PageHero>

      {/* The percussionist: liner notes on a record sleeve */}
      <section id="percussion" className="relative scroll-mt-28 py-14 md:py-28">
        <div className="section-container">
          <SectionHead label="Liner notes" title={percussion.title} highlight={percussion.highlight} subtitle={percussion.subtitle} />
          <ScrollReveal>
            <div className="relative grid overflow-hidden rounded-md bg-film text-[#f1ead9] shadow-[0_30px_60px_var(--shadow-color)] md:grid-cols-[0.8fr_1.2fr]">
              {/* Sleeve art */}
              <div className="relative flex flex-col justify-between gap-10 overflow-hidden bg-accent p-8 text-white md:p-10">
                <div aria-hidden className="absolute -right-24 -bottom-24 size-72 rounded-full border-[28px] border-white/10" />
                <div aria-hidden className="absolute -right-10 -bottom-10 size-40 rounded-full border-[18px] border-white/10" />
                <p className="font-mono text-[0.62rem] tracking-[0.25em] uppercase opacity-80">Side A · Rhythm</p>
                <p className="relative font-hand text-5xl leading-[0.95] font-bold">{percussion.meta || "The Percussionist"}</p>
                <Bars />
              </div>
              <div className="p-8 md:p-10">
                <p className="font-mono text-[0.62rem] tracking-[0.25em] text-white/50 uppercase">Notes</p>
                <RichText html={percussion.body} className="mt-3 leading-relaxed text-white/80 [&_a]:text-accent-light" />
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Intersections: scraps that add up */}
      {intersectionItems.length > 0 && (
        <section id="ideation" className="relative scroll-mt-28 py-14 md:py-28">
          <div aria-hidden className="bg-dots absolute inset-0 opacity-50" />
          <div className="section-container relative">
            <SectionHead label="Where fields meet" title={intersections.title} highlight={intersections.highlight} subtitle={intersections.subtitle} center />
            <ScrollReveal stagger={0.1} className="flex flex-col items-stretch gap-4 md:flex-row md:items-center">
              {intersectionItems.map((item, i) => (
                <div key={i} data-reveal className="flex flex-1 flex-col items-center gap-4 md:flex-row">
                  {i > 0 && (
                    <span aria-hidden className="font-hand text-5xl leading-none text-accent">
                      +
                    </span>
                  )}
                  <article
                    className={cn("relative w-full flex-1 self-stretch p-7 pt-9 shadow-[0_14px_32px_var(--shadow-color)] transition-transform duration-300 hover:rotate-0!", SCRAPS[i % SCRAPS.length], TORN)}
                    style={{ rotate: `${[-2, 1.5, -1, 2][i % 4]}deg` }}
                  >
                    <DynamicIcon name={item.icon} className="size-8 opacity-80" />
                    <h3 className="mt-4 font-hand text-3xl leading-none font-bold text-inherit">{item.title}</h3>
                    {item.text && <p className={cn("mt-3 text-sm leading-relaxed", SCRAP_TEXT[i % SCRAP_TEXT.length])}>{item.text}</p>}
                  </article>
                </div>
              ))}
            </ScrollReveal>
            <p className="mt-10 text-center font-hand text-2xl text-muted">= structured, creative chaos</p>
          </div>
        </section>
      )}

      {/* Talks: tickets */}
      <section id="talks" className="scroll-mt-28 py-14 md:py-28">
        <div className="section-container">
          <SectionHead label="On stage" title={talksHeading.title} highlight={talksHeading.highlight} subtitle={talksHeading.subtitle} />

          {talks.length === 0 && <EmptyState>Talks will appear here soon.</EmptyState>}
          <ScrollReveal stagger={0.06} className="grid gap-8 lg:grid-cols-2">
            {visibleTalks.map((talk, i) => {
              const href = itemPath.talk(talk.slug);
              return (
                <article
                  key={talk._id}
                  data-reveal
                  className="group relative flex min-w-0 flex-col bg-paper shadow-[0_14px_34px_var(--shadow-color)] sm:flex-row transition-transform duration-300 hover:-translate-y-1 hover:rotate-0!"
                  style={{ rotate: `${[-0.8, 0.6, 0.4, -0.5][i % 4]}deg` }}
                >
                  <div className="min-w-0 flex-1 p-6 md:p-7">
                    <div className="flex items-center justify-between gap-3">
                      <span className={cn("stamp -rotate-2", TYPE_INK[talk.type] ?? "text-accent")}>{talk.type.replace("-", " ")}</span>
                      <span className="min-w-0 truncate font-mono text-[0.62rem] tracking-[0.15em] text-muted uppercase">{talk.event}</span>
                    </div>
                    <h3 className="mt-4 font-heading text-xl leading-snug font-semibold text-heading">
                      {href ? (
                        <Link href={href} className="text-inherit underline-offset-4 hover:text-accent hover:underline">
                          {talk.title}
                        </Link>
                      ) : (
                        talk.title
                      )}
                    </h3>
                    {talk.description && <RichText html={talk.description} className="rich-text-inline mt-2 line-clamp-3 text-sm leading-relaxed text-muted" />}
                    {talk.venue && <p className="mt-3 font-hand text-xl leading-tight text-ink/70">@ {talk.venue}</p>}
                  </div>

                  {/* Stub, torn along the dashes: a strip along the bottom on phones, a side stub from sm up. */}
                  <div className="relative flex shrink-0 items-center justify-between gap-3 border-t-2 border-dashed border-border bg-accent/8 px-6 py-3.5 text-center sm:w-32 sm:flex-col sm:border-t-0 sm:border-l-2 sm:px-3 sm:py-6">
                    <span aria-hidden className="absolute -top-3 -left-3 size-6 rounded-full bg-background" />
                    <span aria-hidden className="absolute -top-3 -right-3 size-6 rounded-full bg-background sm:top-auto sm:right-auto sm:-bottom-3 sm:-left-3" />
                    <span className="font-mono text-[0.55rem] tracking-[0.25em] text-muted uppercase">Admit one</span>
                    <span className="font-hand text-2xl leading-none font-bold text-accent">{formatTalkDate(talk.date)}</span>
                    {talk.slidesUrl ? (
                      <a href={talk.slidesUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-hand text-lg text-ink hover:text-accent">
                        slides
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    ) : (
                      <span className="font-mono text-[0.55rem] text-muted">№ {String(i + 1).padStart(3, "0")}</span>
                    )}
                  </div>
                </article>
              );
            })}
          </ScrollReveal>

          {talks.length > TALKS_SHOWN && <ShowMore expanded={showAllTalks} total={talks.length} onToggle={() => setShowAllTalks((v) => !v)} />}

          {archive?.body && (
            <ScrollReveal className="mx-auto mt-20 max-w-4xl">
              <div className="relative rotate-[0.5deg] bg-paper p-8 shadow-[0_20px_44px_var(--shadow-color)] md:p-10">
                <span className="tape -top-3 left-10 rotate-[-5deg]" aria-hidden />
                <span className="tape -top-3 right-10 rotate-[6deg]" aria-hidden />
                {archive.title && <h3 className="font-hand text-4xl font-bold text-heading">{archive.title}</h3>}
                <RichText html={archive.body} className="mt-4 text-sm leading-relaxed text-muted" />
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>
    </main>
  );
}
