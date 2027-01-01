"use client";

// Talks as event tickets, with a search box and a button per kind of talk, on
// the Teach page. The heading and the list of earlier presentations are edited
// under Page text.
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Mic, Search } from "lucide-react";
import type { ITalk, Serialized } from "@/types";
import type { PageBlock } from "@/lib/page-content";
import { CONTACT_HREF } from "@/lib/coded-email";
import { formatTalkDate, itemPath } from "@/lib/items";
import { cn } from "@/lib/utils";
import RichText from "@/components/ui/RichText";
import EmptyState from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SectionHead } from "@/components/studio/SectionHead";
import { ShowMore } from "@/components/studio/ShowMore";

const TALKS_SHOWN = 6;
const TYPE_INK: Record<string, string> = {
  keynote: "text-amber-700 dark:text-amber-400",
  workshop: "text-blue-700 dark:text-blue-400",
  panel: "text-emerald-700 dark:text-emerald-400",
  "guest-lecture": "text-purple-700 dark:text-purple-400",
};
const KINDS: { id: ITalk["type"]; label: string }[] = [
  { id: "keynote", label: "Keynotes" },
  { id: "workshop", label: "Workshops" },
  { id: "guest-lecture", label: "Guest lectures" },
  { id: "panel", label: "Panels" },
];

/** What the search looks through. */
const wordsOf = (talk: Serialized<ITalk>) =>
  [talk.title, talk.event, talk.venue, talk.description?.replace(/<[^>]+>/g, " "), talk.type, formatTalkDate(talk.date)].join(" ").toLowerCase();

export function TalksSection({ talks, heading, archive }: { talks: Serialized<ITalk>[]; heading: PageBlock; archive?: PageBlock }) {
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("");
  const kinds = KINDS.filter(({ id }) => talks.some((talk) => talk.type === id));
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || kind !== "";
  const found = talks.filter((talk) => (!kind || talk.type === kind) && words.every((word) => wordsOf(talk).includes(word)));
  const visibleTalks = showAll ? found : found.slice(0, TALKS_SHOWN);

  return (
      <section id="talks" className="scroll-mt-28 py-14 md:py-20">
        <div className="section-container">
          <SectionHead
            label="On stage"
            title={heading.title}
            highlight={heading.highlight}
            subtitle={heading.subtitle}
            action={
              <Button asChild size="lg">
                <Link href={CONTACT_HREF}>
                  <Mic />
                  Invite me to speak
                </Link>
              </Button>
            }
          />

          {talks.length > 0 && (
            <div className="mb-12 flex flex-col gap-4 lg:flex-row lg:items-center">
              <label className="relative block w-full lg:max-w-sm">
                <span className="sr-only">Search the talks</span>
                <Search aria-hidden className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search: MOOC, animation, AI…"
                  className="h-11 w-full rounded-full border border-card-border bg-paper pr-4 pl-11 text-base text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                />
              </label>
              <div role="group" aria-label="Kind of talk" className="flex flex-wrap gap-2">
                {[{ id: "", label: "All" }, ...kinds].map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={kind === id}
                    onClick={() => setKind(id)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      kind === id ? "border-accent bg-accent text-white" : "border-card-border bg-paper text-foreground/80 hover:border-accent hover:text-accent",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p role="status" className="sr-only">
            {filtering ? `${found.length} talks found` : ""}
          </p>

          {talks.length === 0 && <EmptyState>Talks will appear here soon.</EmptyState>}
          {talks.length > 0 && found.length === 0 && <EmptyState>No talk matches that. Try another word, or press All.</EmptyState>}
          <ScrollReveal key={`${kind}|${search}`} stagger={0.06} className="grid gap-8 lg:grid-cols-2">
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

          {found.length > TALKS_SHOWN && <ShowMore expanded={showAll} total={found.length} onToggle={() => setShowAll((v) => !v)} />}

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
  );
}
