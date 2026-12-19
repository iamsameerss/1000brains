"use client";

import { useState } from "react";
import type { ITalk, Serialized } from "@/types";
import { motion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { Mic, Calendar, MapPin, FileText } from "lucide-react";
import type { PageBlocks } from "@/lib/page-content";
import GradientTitle from "@/components/ui/GradientTitle";
import RichText from "@/components/ui/RichText";
import DynamicIcon from "@/components/ui/DynamicIcon";
import EmptyState from "@/components/ui/EmptyState";
import Link from "next/link";
import { formatTalkDate, itemPath } from "@/lib/items";

type TalkItem = Serialized<ITalk>;


const typeStyles: Record<string, string> = {
  keynote: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  workshop: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  panel: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "guest-lecture": "bg-purple-500/10 text-purple-600 dark:text-purple-400",
};

const TALKS_SHOWN = 6;

export default function InterdisciplinaryView({ talks: talksList, content }: { talks: TalkItem[]; content: PageBlocks }) {
  const [showAllTalks, setShowAllTalks] = useState(false);
  const visibleTalks = showAllTalks ? talksList : talksList.slice(0, TALKS_SHOWN);
  const { hero, percussion, intersections, talks: talksHeading, archive } = content;
  const intersectionItems = intersections.items ?? [];
  const [refPercussion, isPercussionVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.1 });
  const [refIntersection, isIntersectionVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.1 });
  const [refTalks, isTalksVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.1 });

  return (
    <>
      <main className="pt-24">
        {/* Hero */}
        <section className="py-16 px-6">
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              {hero.eyebrow && (
                <p className="text-accent text-sm font-body tracking-wider uppercase mb-3">{hero.eyebrow}</p>
              )}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-4">
                <GradientTitle title={hero.title} highlight={hero.highlight} />
              </h1>
              {hero.subtitle && (
                <p className="text-muted font-body max-w-2xl text-lg leading-relaxed">{hero.subtitle}</p>
              )}
            </motion.div>
          </div>
        </section>

        {/* The Percussionist & Ideator */}
        <section className="py-20 px-6 bg-[var(--surface-alt)]" ref={refPercussion}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isPercussionVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={percussion.title} highlight={percussion.highlight} />
              </h2>
              {percussion.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{percussion.subtitle}</p>}
            </motion.div>

            {/* Audio wave visualization */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={isPercussionVisible ? { opacity: 1 } : {}}
              transition={{ delay: 0.3 }}
              className="glass-card p-8 md:p-12 mb-8"
            >
              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* Wave animation */}
                <div className="flex items-end gap-1 h-24 flex-shrink-0">
                  {Array.from({ length: 30 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 rounded-full bg-gradient-to-t from-accent to-accent-light"
                      animate={{
                        height: [
                          `${20 + Math.sin(i * 0.5) * 40}%`,
                          `${60 + Math.cos(i * 0.7) * 30}%`,
                          `${20 + Math.sin(i * 0.5) * 40}%`,
                        ],
                      }}
                      transition={{
                        duration: 1.5 + (i % 3) * 0.3,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.05,
                      }}
                    />
                  ))}
                </div>

                <div>
                  {percussion.meta && (
                    <h3 className="text-xl font-heading font-semibold mb-3">{percussion.meta}</h3>
                  )}
                  <RichText html={percussion.body} className="text-muted font-body leading-relaxed" />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Academic Intersection */}
        {intersectionItems.length > 0 && (
        <section className="py-20 px-6" ref={refIntersection}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isIntersectionVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={intersections.title} highlight={intersections.highlight} />
              </h2>
              {intersections.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{intersections.subtitle}</p>}
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {intersectionItems.map((item, i) => {
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={isIntersectionVisible ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: i * 0.15 }}
                    className="relative overflow-hidden glass-card p-6 text-center group rounded-2xl transition-all duration-300 hover:shadow-lg hover:shadow-accent/5 hover:border-accent/40 hover:-translate-y-1.5"
                  >
                    {/* Blueprint grid effect in background */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:20px_20px] opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-300" />
                    
                    {/* Glow effect */}
                    <div className="absolute -right-20 -top-20 w-40 h-40 rounded-full bg-accent/5 blur-3xl group-hover:bg-accent/10 transition-all duration-300" />

                    <div className="relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-accent/5 border border-accent/15 flex items-center justify-center mx-auto mb-5 group-hover:bg-accent/15 group-hover:border-accent/30 group-hover:scale-110 transition-all duration-300">
                        <DynamicIcon name={item.icon} className="w-7 h-7 text-accent" />
                      </div>
                      <h3 className="font-heading font-bold text-lg mb-3 text-foreground group-hover:text-accent transition-colors duration-300">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted font-body leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        )}

        {/* Design Thinking Keynotes */}
        <section id="talks" className="py-20 px-6 bg-[var(--surface-alt)] scroll-mt-24" ref={refTalks}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isTalksVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={talksHeading.title} highlight={talksHeading.highlight} />
              </h2>
              {talksHeading.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{talksHeading.subtitle}</p>}
            </motion.div>

            {talksList.length === 0 && <EmptyState>Talks will appear here soon.</EmptyState>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleTalks.map((talk, i) => (
                <motion.div
                  key={talk._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isTalksVisible ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: Math.min(i, 6) * 0.1 }}
                  className="glass-card p-6 group"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-body font-medium capitalize ${
                        typeStyles[talk.type] || ""
                      }`}
                    >
                      {talk.type.replace("-", " ")}
                    </span>
                  </div>

                  <h3 className="text-lg font-heading font-semibold mb-2 group-hover:text-accent transition-colors">
                    {itemPath.talk(talk.slug) ? (
                      <Link href={itemPath.talk(talk.slug)!} className="hover:underline underline-offset-4">
                        {talk.title}
                      </Link>
                    ) : (
                      talk.title
                    )}
                  </h3>

                  {talk.description && (
                    <RichText html={talk.description} className="text-sm text-muted font-body leading-relaxed mb-4" />
                  )}

                  <div className="flex flex-wrap gap-4 text-xs text-muted font-body">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatTalkDate(talk.date)}
                    </span>
                    {talk.venue && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {talk.venue}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Mic className="w-3.5 h-3.5" />
                      {talk.event}
                    </span>
                  </div>

                  {talk.slidesUrl && (
                    <a
                      href={talk.slidesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-body font-medium"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Slides
                    </a>
                  )}
                </motion.div>
              ))}
            </div>

            {talksList.length > TALKS_SHOWN && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllTalks((value) => !value)}
                  className="px-5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-body font-medium hover:border-accent/40 hover:text-accent transition-colors cursor-pointer"
                >
                  {showAllTalks ? "Show fewer" : `Show all ${talksList.length} talks`}
                </button>
              </div>
            )}

            {archive?.body && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                className="mt-16 max-w-4xl mx-auto"
              >
                {archive.title && (
                  <h3 className="text-2xl font-heading font-bold mb-6 text-center">{archive.title}</h3>
                )}
                <RichText
                  html={archive.body}
                  className="glass-card p-6 md:p-8 text-sm text-muted font-body leading-relaxed"
                />
              </motion.div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
