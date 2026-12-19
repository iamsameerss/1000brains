"use client";

import { useState } from "react";
import type { IResearch, Serialized } from "@/types";
import { motion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { ExternalLink, Users } from "lucide-react";
import type { PageBlocks } from "@/lib/page-content";
import GradientTitle from "@/components/ui/GradientTitle";
import RichText from "@/components/ui/RichText";
import DynamicIcon from "@/components/ui/DynamicIcon";
import EmptyState from "@/components/ui/EmptyState";
import Link from "next/link";
import { itemPath, paperLink } from "@/lib/items";

type ResearchItem = Serialized<IResearch>;

const PAPERS_SHOWN = 9;


export default function EdtechLabView({ research: researchList, content }: { research: ResearchItem[]; content: PageBlocks }) {
  const { hero, lcm, society, workshops, research: researchHeading } = content;
  const workshopItems = workshops?.items ?? [];
  const lcmSteps = lcm.items ?? [];
  const [activeLCM, setActiveLCM] = useState(0);
  const [showAllPapers, setShowAllPapers] = useState(false);
  const visiblePapers = showAllPapers ? researchList : researchList.slice(0, PAPERS_SHOWN);
  const [refLCM, isLCMVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.2 });
  const [refResearch, isResearchVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.1 });

  return (
    <>
      <main className="pt-24 flex-1">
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

        {/* LCM Framework */}
        {lcmSteps.length > 0 && (
        <section className="py-20 px-6 bg-[var(--surface-alt)]" ref={refLCM}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isLCMVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={lcm.title} highlight={lcm.highlight} />
              </h2>
              {lcm.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{lcm.subtitle}</p>}
            </motion.div>

            <div className="flex flex-col lg:flex-row items-center gap-12">
              {/* Interactive cycle diagram */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={isLCMVisible ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative w-[320px] h-[320px] flex-shrink-0"
              >
                {lcmSteps.map((step, i) => {
                  const angle = (i * 360) / lcmSteps.length - 90;
                  const rad = (angle * Math.PI) / 180;
                  const x = 160 + 110 * Math.cos(rad);
                  const y = 160 + 110 * Math.sin(rad);
                  const isActive = activeLCM === i;

                  return (
                    <motion.button
                      key={i}
                      aria-label={step.title}
                      onClick={() => setActiveLCM(i)}
                      className={`absolute w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                        isActive
                          ? "bg-accent/10 border-2 border-accent text-accent shadow-lg shadow-accent/20 scale-110"
                          : "bg-[var(--card-bg)] border border-[var(--card-border)] text-muted hover:text-accent hover:border-accent/40"
                      }`}
                      style={{
                        left: x - 32,
                        top: y - 32,
                      }}
                      whileHover={{ scale: isActive ? 1.1 : 1.05 }}
                    >
                      <DynamicIcon name={step.icon} className="w-6 h-6" />
                    </motion.button>
                  );
                })}

                {/* Center label */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full border-2 border-dashed border-[var(--card-border)] flex items-center justify-center">
                    <span className="text-xs font-heading font-bold text-muted text-center leading-tight px-2">
                      {lcm.meta}
                    </span>
                  </div>
                </div>

                {/* Connecting arcs */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 320 320">
                  <circle cx="160" cy="160" r="110" fill="none" stroke="var(--card-border)" strokeWidth="1" strokeDasharray="6 4" />
                </svg>
              </motion.div>

              {/* Step details */}
              <div className="flex-1 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {lcmSteps.map((step, i) => {
                    const isActive = activeLCM === i;
                    return (
                      <motion.button
                        key={i}
                        onClick={() => setActiveLCM(i)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={isLCMVisible ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        className={`relative overflow-hidden glass-card p-5 text-left transition-all duration-300 rounded-2xl ${
                          isActive ? "ring-2 ring-accent/40 shadow-lg" : ""
                        } group hover:border-accent/30`}
                      >
                        {/* Blueprint grid effect in background */}
                        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:16px_16px] opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-300" />
                        
                        <div className="relative z-10 flex flex-col h-full">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-8 h-8 rounded-lg bg-accent/5 border border-accent/10 flex items-center justify-center text-accent group-hover:bg-accent/15 group-hover:scale-105 transition-all duration-300">
                              <DynamicIcon name={step.icon} className="w-4.5 h-4.5" />
                            </div>
                            <h3 className="font-heading font-semibold text-foreground group-hover:text-accent transition-colors duration-300">{step.title}</h3>
                          </div>
                          <p className="text-sm text-muted font-body leading-relaxed mt-1">
                            {step.text}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* EdTech Society */}
        {(society.title || society.body) && (
        <section className="py-20 px-6">
          <div className="section-container">
            <div className="relative overflow-hidden glass-card p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 rounded-3xl group transition-all duration-300 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5">
              {/* Blueprint grid effect in background */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:24px_24px] opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-300" />
              
              <div className="relative z-10 w-16 h-16 rounded-2xl bg-accent/5 border border-accent/15 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/15 group-hover:border-accent/30 group-hover:scale-105 transition-all duration-300">
                <Users className="w-8 h-8 text-accent" />
              </div>
              <div className="relative z-10">
                <h2 className="text-2xl md:text-3xl font-heading font-bold mb-3 text-foreground group-hover:text-accent transition-colors duration-300">
                  {society.title}
                </h2>
                <RichText
                  html={society.body}
                  className="text-muted font-body leading-relaxed max-w-2xl text-sm md:text-base"
                />
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Active Learning workshops */}
        {(workshopItems.length > 0 || workshops?.body) && (
          <section className="py-20 px-6">
            <div className="section-container">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                className="text-center mb-10"
              >
                <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                  <GradientTitle title={workshops.title} highlight={workshops.highlight} />
                </h2>
                {workshops.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{workshops.subtitle}</p>}
              </motion.div>

              {workshops.body && (
                <RichText
                  html={workshops.body}
                  className="max-w-3xl mx-auto mb-10 text-muted font-body leading-relaxed text-sm md:text-base"
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {workshopItems.map((item, i) => (
                  <motion.div
                    key={item.title || i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card p-6 flex flex-col group transition-all duration-300 hover:border-accent/40"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/15 flex items-center justify-center flex-shrink-0">
                        <DynamicIcon name={item.icon || "Users"} className="w-5 h-5 text-accent" />
                      </div>
                      {item.meta && <span className="text-xs text-muted font-body">{item.meta}</span>}
                    </div>
                    <h3 className="text-lg font-heading font-semibold mb-2 group-hover:text-accent transition-colors">
                      {item.title}
                    </h3>
                    {item.text && (
                      <p className="text-sm text-muted font-body leading-relaxed whitespace-pre-line mb-4">{item.text}</p>
                    )}
                    {item.link && (
                      <a
                        href={item.link}
                        target={item.link.startsWith("/") ? undefined : "_blank"}
                        rel={item.link.startsWith("/") ? undefined : "noopener noreferrer"}
                        className="mt-auto inline-flex items-center gap-1.5 text-sm font-body font-medium"
                      >
                        Learn more
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Research Feed */}
        <section id="research" className="py-20 px-6 bg-[var(--surface-alt)] scroll-mt-24" ref={refResearch}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isResearchVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={researchHeading.title} highlight={researchHeading.highlight} />
              </h2>
              {researchHeading.subtitle && (
                <p className="text-muted font-body max-w-lg mx-auto">{researchHeading.subtitle}</p>
              )}
            </motion.div>

            {researchList.length === 0 && <EmptyState>Research will appear here soon.</EmptyState>}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePapers.map((paper, i) => (
                <motion.div
                  key={paper._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isResearchVisible ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: Math.min(i, 8) * 0.1 }}
                  className="relative overflow-hidden glass-card p-6 flex flex-col group rounded-2xl transition-all duration-300 hover:shadow-lg hover:shadow-accent/5 hover:border-accent/40 hover:-translate-y-1.5"
                >
                  {/* Blueprint grid effect in background */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:16px_16px] opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-300" />
                  
                  {/* Glow effect */}
                  <div className="absolute -right-20 -top-20 w-40 h-40 rounded-full bg-accent/5 blur-3xl group-hover:bg-accent/10 transition-all duration-300" />

                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-lg font-mono font-semibold tracking-wider ${
                          paper.status === "published"
                            ? "bg-emerald-500/5 text-emerald-500 border border-emerald-500/10"
                            : paper.status === "funded"
                            ? "bg-amber-500/5 text-amber-500 border border-amber-500/10"
                            : "bg-blue-500/5 text-blue-500 border border-blue-500/10"
                        }`}
                      >
                        {paper.status === "funded"
                          ? `Funded by ${paper.fundingSource}`
                          : paper.status.charAt(0).toUpperCase() + paper.status.slice(1)}
                      </span>
                      <span className="text-xs text-muted font-body ml-auto">{paper.year}</span>
                    </div>

                    <h3 className="font-heading font-bold text-base mb-2 leading-snug text-foreground group-hover:text-accent transition-colors duration-300">
                      {itemPath.paper(paper.slug) ? (
                        <Link href={itemPath.paper(paper.slug)!} className="hover:underline underline-offset-4">
                          {paper.title}
                        </Link>
                      ) : (
                        paper.title
                      )}
                    </h3>

                    <p className="text-sm text-muted font-body mb-2">
                      {paper.authors.join(", ")}
                    </p>

                    <p className="text-sm text-muted/70 font-body italic mb-3">
                      {paper.journal}
                    </p>
                    {paper.abstract && (
                      <RichText
                        html={paper.abstract}
                        className="rich-text-inline text-xs text-muted/80 font-body leading-relaxed mb-4 line-clamp-3"
                      />
                    )}

                    {paperLink(paper) && (
                      <a
                        href={paperLink(paper)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 mb-4 text-sm font-body font-medium"
                      >
                        Read paper
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <div className="flex flex-wrap gap-1.5 mt-auto">
                      {paper.tags.map((tag: string) => (
                        <span
                          key={tag}
                          className="text-xs px-2 py-0.5 rounded-lg bg-accent/5 text-accent font-mono border border-accent/10 group-hover:bg-accent/10 transition-colors"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {researchList.length > PAPERS_SHOWN && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllPapers((value) => !value)}
                  className="px-5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-body font-medium hover:border-accent/40 hover:text-accent transition-colors cursor-pointer"
                >
                  {showAllPapers ? "Show fewer" : `Show all ${researchList.length} publications`}
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
