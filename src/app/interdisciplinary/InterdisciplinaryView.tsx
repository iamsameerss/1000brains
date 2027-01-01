// Rhythm and Words in the studio style: a record you can play in the header,
// the percussion story as a record sleeve's liner notes, the intersections as
// paper scraps added together, and the newest writing from the journal.
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogPostSummary } from "@/lib/data";
import type { PageBlocks } from "@/lib/page-content";
import { cn } from "@/lib/utils";
import RichText from "@/components/ui/RichText";
import DynamicIcon from "@/components/ui/DynamicIcon";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { PageHero } from "@/components/studio/PageHero";
import { SectionHead } from "@/components/studio/SectionHead";
import { LatestPosts } from "@/components/sections/LatestPosts";
import { VinylRecord } from "@/components/studio/VinylRecord";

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

export default function InterdisciplinaryView({ posts, followUrl, content }: { posts: BlogPostSummary[]; followUrl?: string; content: PageBlocks }) {
  const { hero, percussion, intersections, writing } = content;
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
      <section id="percussion" className="relative scroll-mt-28 py-14 md:py-20">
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
        <section id="ideation" className="relative scroll-mt-28 py-14 md:py-20">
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

      <LatestPosts posts={posts} heading={writing} label="In words" followUrl={followUrl} />

      {/* Talks moved to the Teach page: old links to #talks land here. */}
      <section id="talks" className="section-container scroll-mt-28 pb-14 text-center md:pb-20">
        <p className="font-hand text-2xl text-muted">
          Looking for the talks and workshops?{" "}
          <Link href="/global-classroom#talks" className="inline-flex items-center gap-1 text-accent underline underline-offset-4 hover:text-accent-dark">
            They are on the Teach page
            <ArrowRight className="size-4" />
          </Link>
        </p>
      </section>
    </main>
  );
}
