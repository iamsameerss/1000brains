"use client";

// Student projects as sheets clipped together, on the Teach page. Hidden until
// the admin adds one under Page text.
import { useState } from "react";
import { ArrowUpRight, Paperclip } from "lucide-react";
import type { PageBlock } from "@/lib/page-content";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SectionHead } from "@/components/studio/SectionHead";
import { ShowMore } from "@/components/studio/ShowMore";

const PROJECTS_SHOWN = 6;
const TILT = [-1.4, 1, -0.7, 1.3, -1, 0.6];

export function StudentProjectsSection({ projects }: { projects: PageBlock }) {
  const projectItems = projects.items ?? [];
  const [showAllProjects, setShowAllProjects] = useState(false);
  const visibleProjects = showAllProjects ? projectItems : projectItems.slice(0, PROJECTS_SHOWN);
  if (projectItems.length === 0) return null;

  return (
    <section id="student-projects" className="scroll-mt-28 py-14 md:py-20">
      <div className="section-container">
        <SectionHead label="From the students" title={projects.title} highlight={projects.highlight} subtitle={projects.subtitle} />
        <ScrollReveal stagger={0.05} className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, i) => (
            <article
              key={`${project.title}-${i}`}
              data-reveal
              className="group relative flex flex-col bg-paper p-6 pt-8 shadow-[0_12px_30px_var(--shadow-color)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-0!"
              style={{ rotate: `${TILT[i % TILT.length] * 0.6}deg` }}
            >
              <Paperclip aria-hidden className="absolute -top-4 left-6 size-9 -rotate-12 text-muted" strokeWidth={1.5} />
              {project.meta && <p className="font-mono text-[0.62rem] tracking-[0.2em] text-accent uppercase">{project.meta}</p>}
              <h3 className="mt-2 font-heading text-lg leading-snug font-semibold text-heading">{project.title}</h3>
              {project.text && <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted">{project.text}</p>}
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex w-fit items-center gap-1 pt-4 font-hand text-xl text-accent">
                  see the project
                  <ArrowUpRight className="size-4" />
                </a>
              )}
            </article>
          ))}
        </ScrollReveal>
        {projectItems.length > PROJECTS_SHOWN && (
          <ShowMore expanded={showAllProjects} total={projectItems.length} onToggle={() => setShowAllProjects((v) => !v)} />
        )}
      </div>
    </section>
  );
}
