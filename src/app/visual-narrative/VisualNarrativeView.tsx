"use client";

import { useState } from "react";
import type { IFilm, IProject, Serialized } from "@/types";
import type { PageBlocks } from "@/lib/page-content";
import GradientTitle from "@/components/ui/GradientTitle";
import RichText from "@/components/ui/RichText";
import CoverImage from "@/components/ui/CoverImage";
import EmptyState from "@/components/ui/EmptyState";
import { motion, AnimatePresence } from "framer-motion";
import {
  Film,
  Box,
  Brush,
  Palette,
  Play,
  Award,
  X,
} from "lucide-react";
function getYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11
    ? `https://www.youtube.com/embed/${match[2]}`
    : null;
}
type FilmItem = Serialized<IFilm>;
type ProjectItem = Serialized<IProject>;

const tabs = [
  { id: "films", label: "Films Archive", icon: Film },
  { id: "design", label: "Design & Animation", icon: Palette },
  { id: "3d", label: "3D Visualization", icon: Box },
  { id: "calligraphy", label: "Calligraphy", icon: Brush },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function VisualNarrativeView({
  films: filmsList,
  projects: projectsList,
  content,
}: {
  films: FilmItem[];
  projects: ProjectItem[];
  content: PageBlocks;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("films");
  const [selectedFilm, setSelectedFilm] = useState<string | null>(null);
  const hero = content.hero;

  const displayFilms = filmsList;
  const display3D = projectsList.filter((p) => p.category === "3d-visualization");
  const displayCalligraphy = projectsList.filter((p) => p.category === "calligraphy");
  const displayDesign = projectsList.filter((p) => p.category === "design");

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

        {/* Tabs */}
        <section className="px-6 sticky top-16 md:top-20 z-30 bg-[var(--background)]/80 backdrop-blur-xl border-b border-[var(--border)] py-3">
          <div className="section-container flex gap-2 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-body font-medium whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? "bg-accent text-white shadow-lg shadow-accent/20"
                      : "text-muted hover:text-foreground hover:bg-[var(--surface-alt)]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Content */}
        <div className="py-16 px-6">
          <div className="section-container">
            <AnimatePresence mode="wait">
              {/* Films */}
              {activeTab === "films" && (
                <motion.div
                  key="films"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  {displayFilms.length === 0 && <EmptyState>Films will appear here soon.</EmptyState>}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayFilms.map((film, i) => (
                      <motion.div
                        key={film._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card overflow-hidden group cursor-pointer"
                        onClick={() => setSelectedFilm(film._id || null)}
                      >
                        <div className="relative aspect-video bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                          {film.thumbnail ? (
                            <CoverImage src={film.thumbnail} alt={film.title} />
                          ) : (
                            <Film className="w-12 h-12 text-primary/30" />
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                            <Play className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          {film.year ? (
                            <span className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/50 text-white text-xs font-body">
                              {film.year}
                            </span>
                          ) : null}
                        </div>
                        <div className="p-5">
                          <h3 className="font-heading font-semibold text-lg mb-1">
                            {film.title}
                          </h3>
                          <p className="text-sm text-muted font-body mb-3">
                            {film.subtitle}
                          </p>
                          <RichText
                            html={film.description}
                            className="rich-text-inline text-xs text-muted/80 font-body leading-relaxed mb-4 line-clamp-3"
                          />
                          {film.awards.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {film.awards.map((award: string) => (
                                <span
                                  key={award}
                                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-body"
                                >
                                  <Award className="w-3 h-3" />
                                  {award}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Design & Animation */}
              {activeTab === "design" && (
                <motion.div
                  key="design"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  {displayDesign.length === 0 && <EmptyState>Design work will appear here soon.</EmptyState>}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayDesign.map((project, i) => (
                      <motion.div
                        key={project._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card overflow-hidden group flex flex-col"
                      >
                        {project.images?.[0] && (
                          <div className="relative aspect-video">
                            <CoverImage src={project.images[0]} alt={project.title} />
                          </div>
                        )}
                        <div className="p-6 flex flex-col flex-1">
                          {!project.images?.[0] && (
                            <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/15 flex items-center justify-center mb-4 group-hover:bg-accent/15 transition-colors">
                              <Palette className="w-5 h-5 text-accent" />
                            </div>
                          )}
                          <h3 className="font-heading font-semibold text-lg mb-2">{project.title}</h3>
                          <RichText html={project.description} className="text-sm text-muted font-body leading-relaxed mb-4" />
                          {(project.tools ?? []).length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-auto">
                              {(project.tools ?? []).map((tool) => (
                                <span
                                  key={tool}
                                  className="text-xs px-2.5 py-1 rounded-full bg-primary/8 text-primary font-body"
                                >
                                  {tool}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* 3D Visualization */}
              {activeTab === "3d" && (
                <motion.div
                  key="3d"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  {display3D.length === 0 && <EmptyState>3D work will appear here soon.</EmptyState>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {display3D.map((project, i) => (
                      <motion.div
                        key={project._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card overflow-hidden group"
                      >
                        <div className="relative aspect-square bg-gradient-to-br from-primary/8 to-accent/8 flex items-center justify-center">
                          {project.images?.[0] ? (
                            <CoverImage src={project.images[0]} alt={project.title} />
                          ) : (
                            <Box className="w-16 h-16 text-primary/20 group-hover:text-primary/40 transition-colors" />
                          )}
                        </div>
                        <div className="p-5">
                          <h3 className="font-heading font-semibold mb-2">
                            {project.title}
                          </h3>
                          <RichText html={project.description} className="text-sm text-muted font-body mb-3" />
                          <div className="flex flex-wrap gap-1.5">
                            {(project.tools ?? []).map((tool) => (
                              <span
                                key={tool}
                                className="text-xs px-2.5 py-1 rounded-full bg-primary/8 text-primary font-body"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Calligraphy */}
              {activeTab === "calligraphy" && (
                <motion.div
                  key="calligraphy"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  {displayCalligraphy.length === 0 && <EmptyState>Calligraphy will appear here soon.</EmptyState>}
                  <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                    {displayCalligraphy.map((work, i) => (
                      <motion.div
                        key={work._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card overflow-hidden break-inside-avoid group"
                      >
                        {work.images?.[0] ? (
                          // Natural height keeps the masonry layout of real artwork.
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={work.images[0]} alt={work.title} className="w-full h-auto block" loading="lazy" />
                        ) : (
                          <div
                            className="bg-gradient-to-br from-primary/6 to-accent/6 flex items-center justify-center"
                            style={{ height: `${180 + (i % 3) * 60}px` }}
                          >
                            <Brush className="w-12 h-12 text-accent/20 group-hover:text-accent/40 transition-colors" />
                          </div>
                        )}
                        <div className="p-5">
                          <h3 className="font-heading font-semibold mb-1">
                            {work.title}
                          </h3>
                          <RichText html={work.description} className="text-sm text-muted font-body" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Film Detail Modal */}
        <AnimatePresence>
          {selectedFilm && (() => {
            const filmItem = filmsList.find((f) => f._id === selectedFilm);
            if (!filmItem) return null;
            const embedUrl = getYouTubeEmbedUrl(filmItem.videoUrl);

            return (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto"
                onClick={() => setSelectedFilm(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  transition={{ duration: 0.3 }}
                  className="glass-card w-full max-w-3xl relative overflow-hidden bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-2xl p-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Close button */}
                  <button
                    onClick={() => setSelectedFilm(null)}
                    className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors flex items-center justify-center cursor-pointer shadow-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Video Player or Thumbnail */}
                  <div className="relative aspect-video w-full bg-black">
                    {embedUrl ? (
                      <iframe
                        src={embedUrl}
                        title={filmItem.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    ) : filmItem.thumbnail ? (
                      <CoverImage src={filmItem.thumbnail} alt={filmItem.title} />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex flex-col items-center justify-center text-center p-6">
                        <Film className="w-16 h-16 text-accent/30 mb-3" />
                        <span className="text-sm text-muted font-body">No video preview available</span>
                      </div>
                    )}
                  </div>

                  {/* Film Details */}
                  <div className="p-6 md:p-8 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-heading font-bold text-foreground leading-tight">
                          {filmItem.title}
                        </h2>
                        <p className="text-sm text-muted font-body mt-1">
                          {filmItem.subtitle}
                        </p>
                      </div>
                      {filmItem.year ? (
                        <span className="px-3.5 py-1.5 rounded-xl bg-accent/10 text-accent font-mono text-xs font-semibold border border-accent/20">
                          Released in {filmItem.year}
                        </span>
                      ) : null}
                    </div>

                    {/* Description */}
                    <RichText html={filmItem.description} className="text-sm text-muted font-body leading-relaxed" />

                    {/* Awards list */}
                    {filmItem.awards && filmItem.awards.length > 0 && (
                      <div className="pt-4 border-t border-[var(--border)]">
                        <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 font-mono">
                          Awards & Recognition
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {filmItem.awards.map((award: string) => (
                            <span
                              key={award}
                              className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-body font-medium border border-amber-500/20 shadow-sm"
                            >
                              <Award className="w-3.5 h-3.5" />
                              {award}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </main>
    </>
  );
}
