// The impact numbers, handwritten on a page torn from a notebook: ruled lines,
// a red margin, punched holes and pencil marks. The numbers count up (CountUp)
// but are in the server HTML from the start.
import type { PageBlock } from "@/lib/page-content";
import { CountUp } from "@/components/motion/CountUp";
import { InViewTitle } from "@/components/motion/InViewTitle";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Scribble, type ScribbleShape } from "@/components/studio/Scribble";

interface Stats {
  learners: number;
  blogVisits: number;
  yearsExperience: number;
  phdScholars: number;
}

const DEFAULT_STATS: Stats = { learners: 100000, blogVisits: 176181, yearsExperience: 25, phdScholars: 3 };

export default function ImpactCounter({ stats: statsProp, heading }: { stats?: Stats | null; heading: PageBlock }) {
  const s = statsProp ?? DEFAULT_STATS;
  const stats: { label: string; note: string; value: number; suffix: string; mark: ScribbleShape }[] = [
    { label: "learners worldwide", note: "and counting!", value: s.learners, suffix: "+", mark: "circle" },
    { label: "visits to the blog", note: "1000 brains", value: s.blogVisits, suffix: "", mark: "underline" },
    { label: "years of practice", note: "design → film → edtech", value: s.yearsExperience, suffix: "+", mark: "double" },
    { label: "PhD scholars guided", note: "proud", value: s.phdScholars, suffix: "", mark: "star" },
  ];

  return (
    <section className="relative py-24 md:py-32">
      <div className="section-container">
        <ScrollReveal>
          <div
            className="relative mx-auto max-w-5xl -rotate-[0.6deg] bg-paper py-12 pr-6 pl-14 shadow-[0_30px_60px_var(--shadow-color),0_2px_4px_rgba(0,0,0,0.06)] sm:pl-24 md:py-16 md:pr-14"
            style={{
              backgroundImage:
                "linear-gradient(to right, transparent 3.2rem, rgba(214,92,92,.55) 3.2rem, rgba(214,92,92,.55) calc(3.2rem + 1.5px), transparent calc(3.2rem + 1.5px)), repeating-linear-gradient(to bottom, transparent 0, transparent 2.15rem, color-mix(in srgb, var(--primary) 16%, transparent) 2.15rem, color-mix(in srgb, var(--primary) 16%, transparent) calc(2.15rem + 1px))",
            }}
          >
            {/* Punched holes */}
            <div aria-hidden className="absolute inset-y-10 left-3 flex flex-col justify-around">
              {[0, 1, 2].map((n) => (
                <span key={n} className="size-5 rounded-full bg-background shadow-[inset_0_2px_3px_rgba(0,0,0,0.2)]" />
              ))}
            </div>
            <span className="tape -top-3 right-16 rotate-[5deg]" aria-hidden />

            <p className="font-mono text-xs tracking-[0.25em] text-accent uppercase">In numbers</p>
            <InViewTitle text={heading.title ?? ""} highlight={heading.highlight} className="mt-2 font-heading text-headline font-bold text-heading" />
            {heading.subtitle && <p className="mt-2 font-hand text-2xl text-muted">{heading.subtitle}</p>}

            <dl className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2">
              {stats.map((stat, i) => (
                <div key={stat.label} className="relative" style={{ rotate: `${[-1.5, 1, 1.2, -1][i]}deg` }}>
                  <dt className="font-hand text-2xl text-muted">{stat.label}</dt>
                  <dd className="relative mt-1 w-fit">
                    <CountUp value={stat.value} suffix={stat.suffix} className="relative z-[1] block font-hand text-[clamp(3.25rem,2.5rem+3vw,5.25rem)] leading-none font-bold text-ink" />
                    {stat.mark === "circle" && <Scribble shape="circle" strokeWidth={2.5} delay={500} className="absolute -inset-x-6 -inset-y-4 h-[calc(100%+2rem)] w-[calc(100%+3rem)]" />}
                    {stat.mark === "underline" && <Scribble shape="underline" delay={600} className="absolute -bottom-2 left-0 h-4 w-full" />}
                    {stat.mark === "double" && <Scribble shape="double" strokeWidth={3} delay={700} className="absolute -bottom-3 left-0 h-5 w-full" />}
                    {stat.mark === "star" && <Scribble shape="star" strokeWidth={2.5} delay={800} className="absolute top-0 -right-12 size-9" />}
                  </dd>
                  <p className="mt-2 font-hand text-xl text-accent">{stat.note}</p>
                </div>
              ))}
            </dl>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
