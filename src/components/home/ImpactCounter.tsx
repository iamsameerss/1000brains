// The impact numbers as an Arc UI "stats-band" (free tier), https://uiarc.dev,
// via the platform design system. Licence: MIT. Adapted: our palette and icons;
// the numbers count up (CountUp) but are in the server HTML from the start.
import { Clock, Eye, GraduationCap, Users } from "lucide-react";
import type { PageBlock } from "@/lib/page-content";
import { CountUp } from "@/components/motion/CountUp";
import { InViewTitle } from "@/components/motion/InViewTitle";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface Stats {
  learners: number;
  blogVisits: number;
  yearsExperience: number;
  phdScholars: number;
}

const DEFAULT_STATS: Stats = { learners: 100000, blogVisits: 176181, yearsExperience: 25, phdScholars: 3 };

export default function ImpactCounter({ stats: statsProp, heading }: { stats?: Stats | null; heading: PageBlock }) {
  const s = statsProp ?? DEFAULT_STATS;
  const stats = [
    { label: "Learners worldwide", value: s.learners, suffix: "+", icon: Users },
    { label: "Blog visits", value: s.blogVisits, suffix: "", icon: Eye },
    { label: "Years of experience", value: s.yearsExperience, suffix: "+", icon: Clock },
    { label: "PhD scholars", value: s.phdScholars, suffix: "", icon: GraduationCap },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-[var(--surface-alt)] py-24 md:py-32">
      <div className="absolute inset-0 -z-10 bg-dots opacity-80 mask-fade-radial" />
      <div className="section-container">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 font-mono text-xs tracking-[0.25em] text-accent uppercase">In numbers</p>
          <InViewTitle text={heading.title ?? ""} highlight={heading.highlight} className="font-heading text-display font-bold text-heading" />
          {heading.subtitle && (
            <ScrollReveal delay={0.1}>
              <p className="mt-5 font-body text-lead text-muted">{heading.subtitle}</p>
            </ScrollReveal>
          )}
        </div>

        <ScrollReveal stagger={0.08} className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">
          {stats.map(({ label, value, suffix, icon: Icon }) => (
            <div
              key={label}
              data-reveal
              className="group relative flex flex-col justify-between gap-10 overflow-hidden rounded-[1.75rem] border border-card-border bg-surface p-6 transition-colors duration-300 hover:border-accent/40 sm:p-8 lg:min-h-72"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-accent/10 text-accent ring-1 ring-accent/20 transition-transform duration-300 group-hover:-rotate-6">
                <Icon className="size-5" />
              </span>
              <div>
                <CountUp value={value} suffix={suffix} className="block font-heading text-stat font-bold text-foreground" />
                <p className="mt-3 font-body text-sm text-muted">{label}</p>
              </div>
            </div>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
