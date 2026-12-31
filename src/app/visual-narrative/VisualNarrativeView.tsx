// Visual Narrative in the studio style: a strip of film in the header, the tabs
// as labels on film cans, the films as frames cut from a reel, design and 3D
// work as taped prints and the calligraphy hung up on clothespins.
// Server-rendered; every card opens the item's own page.
import Link from "next/link";
import { Award, Box, Brush, Film, Palette, Play } from "lucide-react";
import type { IFilm, IProject, Serialized } from "@/types";
import type { PageBlocks } from "@/lib/page-content";
import { plainText } from "@/lib/text";
import { cn } from "@/lib/utils";
import { TRIO_GRID, trioCell } from "@/lib/last-row";
import RichText from "@/components/ui/RichText";
import CoverImage from "@/components/ui/CoverImage";
import EmptyState from "@/components/ui/EmptyState";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { PageHero } from "@/components/studio/PageHero";
import { Print, TILTS } from "@/components/studio/Print";
import { HandNote } from "@/components/studio/HandNote";
import { ScrollToCurrent } from "@/components/studio/ScrollToCurrent";
import { VISUAL_TABS, type VisualTabId } from "./tabs";

type FilmItem = Serialized<IFilm>;
type ProjectItem = Serialized<IProject>;

const TAB_ICONS = { films: Film, design: Palette, "3d": Box, calligraphy: Brush } as const;
const TAB_NOTES = {
  films: "roll the tape",
  design: "pinned to the board",
  "3d": "fresh off the render farm",
  calligraphy: "ink still drying",
} as const;

/** Detail page of an item, or undefined for an item saved before slugs existed. */
const itemHref = (tab: VisualTabId, slug?: string) => (slug ? `/visual-narrative/${tab}/${slug}` : undefined);
const pad = (n: number) => String(n).padStart(2, "0");

/** A strip of film with a few frames from his films, for the header. */
function FilmStrip({ films }: { films: FilmItem[] }) {
  const frames = films.filter((f) => f.thumbnail).slice(0, 4);
  if (frames.length < 2) return null;
  return (
    <div className="relative mx-auto max-w-xl -rotate-[4deg] lg:mr-0">
      <div className="overflow-hidden rounded-md bg-film py-2 shadow-[0_30px_60px_var(--shadow-color)]">
        <div className="sprocket-row" />
        <div className="grid grid-cols-2 gap-2 px-3 py-2">
          {frames.map((film, i) => (
            <Link
              key={film._id}
              href={itemHref("films", film.slug) ?? "/visual-narrative/films"}
              className="group relative block aspect-video overflow-hidden rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <CoverImage src={film.thumbnail} alt={film.title} className="sepia-[0.25] transition-all duration-500 group-hover:scale-105 group-hover:sepia-0" />
              <span className="absolute bottom-1 left-1.5 font-mono text-[0.55rem] tracking-widest text-white/80 [text-shadow:0_1px_2px_#000]">
                {pad(i + 1)}A ▸
              </span>
            </Link>
          ))}
        </div>
        <div className="sprocket-row" />
      </div>
      <HandNote className="absolute -bottom-12 left-6 text-xl" tilt={3}>
        ↑ frames from the reel — tap one
      </HandNote>
    </div>
  );
}

/** A film as a frame cut from a reel: sprocket holes above and below. */
function FilmFrame({ film, index, className }: { film: FilmItem; index: number; className?: string }) {
  const href = itemHref("films", film.slug);
  return (
    <article data-reveal className={cn("group relative h-full", className)}>
      <div className="flex h-full flex-col overflow-hidden rounded-md bg-film text-[#f1ead9] shadow-[0_14px_40px_var(--shadow-color)] transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-[-0.6deg]">
        <div className="sprocket-row mt-1.5" />
        <div className="relative mx-3 my-1.5 aspect-video overflow-hidden rounded-sm bg-white/5">
          {film.thumbnail ? (
            <CoverImage src={film.thumbnail} alt={film.title} className="transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <Film className="absolute inset-0 m-auto size-12 text-white/20" />
          )}
          <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/30">
            <span className="grid size-12 scale-90 place-items-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
              <Play className="size-5 translate-x-px fill-current" />
            </span>
          </span>
        </div>
        <div className="sprocket-row" />
        <div className="flex flex-1 flex-col p-5 pt-3">
          <p className="flex justify-between font-mono text-[0.6rem] tracking-[0.2em] text-white/45 uppercase">
            <span>Frame {pad(index + 1)}</span>
            {film.year ? <span>{film.year}</span> : null}
          </p>
          <h2 className="mt-2 font-heading text-xl font-semibold text-white">{film.title}</h2>
          {film.subtitle && <p className="mt-1 font-hand text-xl leading-tight text-accent-light">{film.subtitle}</p>}
          <RichText html={film.description} className="rich-text-inline mt-3 line-clamp-3 text-sm leading-relaxed text-white/65" />
          {film.awards.length > 0 && (
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
              {film.awards.map((award) => (
                <li
                  key={award}
                  className="inline-flex items-center gap-1 rounded-full border border-[#e8c26a]/50 px-2.5 py-1 font-mono text-[0.62rem] tracking-wide text-[#f0d48a]"
                >
                  <Award className="size-3" />
                  {award}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {/* The whole frame opens the film; laid over it so links in the text stay valid. */}
      {href && <Link href={href} aria-label={film.title} className="absolute inset-0 z-[1] rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" />}
    </article>
  );
}

function Tools({ tools }: { tools?: string[] }) {
  if (!tools?.length) return null;
  return <span className="mt-1 block font-mono text-[0.62rem] tracking-wide text-muted">{tools.join(" · ")}</span>;
}

/** A clothespin, for the calligraphy line. */
function Clothespin({ index }: { index: number }) {
  return (
    <span
      aria-hidden
      className="absolute -top-5 left-1/2 z-[3] h-10 w-3.5 -translate-x-1/2 rounded-[3px] bg-[#c99a62] shadow-[1px_2px_3px_rgba(0,0,0,0.25)] before:absolute before:inset-x-0 before:top-4 before:h-px before:bg-black/25 dark:bg-[#a87c4a]"
      style={{ rotate: `${-TILTS[index % TILTS.length] * 1.5}deg` }}
    />
  );
}

export default function VisualNarrativeView({
  films,
  projects,
  content,
  activeTab,
}: {
  films: FilmItem[];
  projects: ProjectItem[];
  content: PageBlocks;
  activeTab: VisualTabId;
}) {
  const hero = content.hero;
  const byCategory = {
    design: projects.filter((p) => p.category === "design"),
    "3d": projects.filter((p) => p.category === "3d-visualization"),
    calligraphy: projects.filter((p) => p.category === "calligraphy"),
  };
  const counts: Record<VisualTabId, number> = {
    films: films.length,
    design: byCategory.design.length,
    "3d": byCategory["3d"].length,
    calligraphy: byCategory.calligraphy.length,
  };

  return (
    <main className="flex-1 pt-24">
      <PageHero eyebrow={hero.eyebrow} title={hero.title} highlight={hero.highlight} subtitle={hero.subtitle} sheet="Reel 01">
        <FilmStrip films={films} />
      </PageHero>

      {/* The tabs: labels on film cans */}
      <nav aria-label="Visual Narrative sections" className="sticky top-[5.25rem] z-30 py-3 md:top-[5.75rem]">
        <div className="section-container">
          <ScrollToCurrent current={activeTab} className="flex gap-2 overflow-x-auto rounded-2xl border border-border bg-background/85 p-1.5 shadow-[0_8px_24px_var(--shadow-color)] backdrop-blur-xl [scrollbar-width:none] sm:w-fit sm:max-w-full">
            {VISUAL_TABS.map((tab, i) => {
              const Icon = TAB_ICONS[tab.id];
              const active = activeTab === tab.id;
              return (
                <li key={tab.id} className="shrink-0">
                  <Link
                    href={`/visual-narrative/${tab.id}`}
                    scroll={false}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-4 py-2 transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "bg-film text-white shadow-md" : "text-muted hover:bg-surface-alt hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-7 place-items-center rounded-full border-2 border-dashed transition-transform duration-500",
                        active ? "rotate-45 border-accent-light text-accent-light" : "border-current",
                      )}
                    >
                      <Icon className={cn("size-3.5", active && "-rotate-45")} />
                    </span>
                    <span className="font-hand text-xl leading-none whitespace-nowrap">{tab.label}</span>
                    <span className={cn("font-mono text-[0.6rem]", active ? "text-white/55" : "text-muted/70")}>
                      {pad(i + 1)}·{counts[tab.id]}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ScrollToCurrent>
        </div>
      </nav>

      <section className="py-14 md:py-20">
        <div className="section-container">
          <HandNote className="mb-10 ml-1 text-xl" tilt={-1.5}>
            {TAB_NOTES[activeTab]} — {counts[activeTab]} {counts[activeTab] === 1 ? "piece" : "pieces"}
          </HandNote>

          {activeTab === "films" &&
            (films.length === 0 ? (
              <EmptyState>Films will appear here soon.</EmptyState>
            ) : (
              <ScrollReveal key="films" stagger={0.06} className={cn("gap-7", TRIO_GRID)}>
                {films.map((film, i) => (
                  <FilmFrame key={film._id} film={film} index={i} className={trioCell(i, films.length)} />
                ))}
              </ScrollReveal>
            ))}

          {(activeTab === "design" || activeTab === "3d") &&
            (byCategory[activeTab].length === 0 ? (
              <EmptyState>{activeTab === "3d" ? "3D work" : "Design work"} will appear here soon.</EmptyState>
            ) : (
              <ScrollReveal
                key={activeTab}
                stagger={0.05}
                className={cn("gap-7", activeTab === "3d" ? cn("grid grid-cols-2 gap-y-10", byCategory["3d"].length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3") : "columns-1 sm:columns-2 lg:columns-3")}
              >
                {byCategory[activeTab].map((project, i) => (
                  <div key={project._id} data-reveal className={cn(activeTab === "design" && "mb-6 break-inside-avoid pt-4")}>
                    <Print
                      href={itemHref(activeTab, project.slug)}
                      index={i}
                      image={project.images?.[0]}
                      alt={project.title}
                      square={activeTab === "3d"}
                      stamp={activeTab === "3d" ? "Render" : "Design"}
                      caption={project.title}
                      placeholder={activeTab === "3d" ? <Box className="size-14" /> : <Palette className="size-12" />}
                    >
                      {activeTab === "design" && project.description && (
                        <span className="mt-1.5 line-clamp-3 block text-sm leading-relaxed text-muted">{plainText(project.description, 180)}</span>
                      )}
                      <Tools tools={project.tools} />
                    </Print>
                  </div>
                ))}
              </ScrollReveal>
            ))}

          {activeTab === "calligraphy" &&
            (byCategory.calligraphy.length === 0 ? (
              <EmptyState>Calligraphy will appear here soon.</EmptyState>
            ) : (
              <ScrollReveal key="calligraphy" stagger={0.05} className="columns-1 gap-8 pt-4 sm:columns-2 lg:columns-3">
                {byCategory.calligraphy.map((work, i) => (
                  <div key={work._id} data-reveal className="relative mb-14 break-inside-avoid pt-3">
                    {/* The line the work hangs from */}
                    <span aria-hidden className="absolute inset-x-[-1rem] top-0 h-px bg-ink/30" />
                    <Clothespin index={i} />
                    <Print
                      href={itemHref("calligraphy", work.slug)}
                      index={i}
                      image={work.images?.[0]}
                      alt={work.title}
                      caption={work.title}
                      placeholder={<Brush className="size-12" />}
                      className="[&_.tape]:hidden"
                    />
                  </div>
                ))}
              </ScrollReveal>
            ))}
        </div>
      </section>
    </main>
  );
}
