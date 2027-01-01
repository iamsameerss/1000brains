// The Global Classroom in the studio style: the numbers chalked on a board,
// each MOOC as a page from a lesson notebook, talks, workshops, students' work
// and the learners' words on sticky notes. Server-rendered; the counts count up once on screen.
import Link from "next/link";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import type { ICourse, ISiteSettings, ITalk, ITestimonial, Serialized } from "@/types";
import type { PageBlock, PageBlocks } from "@/lib/page-content";
import { itemPath } from "@/lib/items";
import { cn, formatNumber } from "@/lib/utils";
import { PAIR_GRID, pairCell } from "@/lib/last-row";
import { stackInto } from "@/lib/stack";
import RichText from "@/components/ui/RichText";
import CoverImage from "@/components/ui/CoverImage";
import EmptyState from "@/components/ui/EmptyState";
import { CountUp } from "@/components/motion/CountUp";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { PageHero } from "@/components/studio/PageHero";
import { SectionHead } from "@/components/studio/SectionHead";
import { HandNote } from "@/components/studio/HandNote";
import { StudentProjectsSection } from "@/components/sections/StudentProjectsSection";
import { TalksSection } from "@/components/sections/TalksSection";
import { WorkshopsSection } from "@/components/sections/WorkshopsSection";

const PLATFORM_INK: Record<string, string> = {
  NPTEL: "text-blue-700 dark:text-blue-400",
  SWAYAM: "text-emerald-700 dark:text-emerald-400",
  IITBombayX: "text-purple-700 dark:text-purple-400",
  edX: "text-red-700 dark:text-red-400",
};
const NOTES = [
  "bg-[#fbe7a1] dark:bg-[#4a4220]",
  "bg-[#f9cfc4] dark:bg-[#4d2c27]",
  "bg-[#cfe6d2] dark:bg-[#24402c]",
  "bg-[#cfdff5] dark:bg-[#243650]",
];
const TILT = [-2, 1.6, -1.2, 2.2, -1.6, 1];

/** The numbers, chalked on a board, for the header. */
function Chalkboard({ stats }: { stats: { value: number; label: string }[] }) {
  return (
    <div className="relative mx-auto max-w-lg rotate-[1.5deg] lg:mr-0">
      <div className="rounded-xl border-[14px] border-[#8a5a35] bg-chalk p-7 text-[#f3f1ea] shadow-[inset_0_0_70px_rgba(0,0,0,0.4),0_30px_60px_var(--shadow-color)] dark:border-[#5e3d24]">
        <div className="flex items-center justify-between font-hand text-xl text-white/55">
          <span>Class register</span>
          <GraduationCap className="size-6" />
        </div>
        <dl className="mt-4 space-y-4">
          {stats.map((stat, i) => (
            <div key={stat.label} className="flex items-baseline justify-between gap-4 border-b border-dashed border-white/20 pb-3 last:border-0">
              <dt className="font-hand text-2xl text-white/75">{stat.label}</dt>
              <dd className={cn("font-hand text-5xl leading-none font-bold [text-shadow:0_0_1px_rgba(255,255,255,.6)]", i === 0 ? "text-[#f6d58e]" : "text-white")}>
                <CountUp value={stat.value} suffix="+" />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {/* Chalk tray */}
      <div className="absolute inset-x-8 -bottom-2 h-2 rounded-sm bg-[#6f4628]">
        <span className="absolute -top-1.5 left-8 h-2 w-9 rounded-full bg-white/90" />
        <span className="absolute -top-1.5 left-20 h-2 w-5 rounded-full bg-[#f6d58e]" />
        <span className="absolute -top-2 right-10 h-3 w-12 rounded-sm bg-[#3b2b20]" />
      </div>
    </div>
  );
}

export default function GlobalClassroomView({
  courses,
  testimonials,
  content,
  settings,
  talks,
  talksHeading,
  archive,
  workshops,
  studentProjects,
}: {
  courses: Serialized<ICourse>[];
  testimonials: Serialized<ITestimonial>[];
  content: PageBlocks;
  settings: Serialized<ISiteSettings> | null;
  talks: Serialized<ITalk>[];
  talksHeading: PageBlock;
  archive: PageBlock;
  workshops: PageBlock;
  studentProjects: PageBlock;
}) {
  const { hero, courses: coursesHeading, testimonials: testimonialsHeading } = content;
  const stats = settings?.stats;
  const platformCount = new Set(courses.map((c) => c.platform)).size;

  const renderNote = (t: Serialized<ITestimonial>, i: number) => {
    // Stars only when the learner gave a rating; a quote is not a review.
    const stars = t.rating ? Math.max(1, Math.min(5, Math.round(t.rating))) : 0;
    return (
      <figure
        key={t._id}
        data-reveal
        className={cn(
          "relative p-6 pt-8 text-ink shadow-[0_12px_28px_var(--shadow-color)] transition-transform duration-300 hover:scale-[1.02] hover:rotate-0!",
          NOTES[i % NOTES.length],
        )}
        style={{ rotate: `${TILT[i % TILT.length]}deg` }}
      >
        {/* Push pin */}
        <span aria-hidden className="absolute -top-2 left-1/2 size-5 -translate-x-1/2 rounded-full bg-accent shadow-[inset_-2px_-2px_3px_rgba(0,0,0,0.3),0_3px_4px_rgba(0,0,0,0.25)]" />
        {stars > 0 && (
          <p aria-label={`Rated ${stars} out of 5`} className="mb-3 font-mono text-sm tracking-widest text-accent-dark dark:text-accent-light">
            {"★".repeat(stars)}
            <span className="opacity-25">{"★".repeat(5 - stars)}</span>
          </p>
        )}
        <blockquote>
          <RichText html={t.content} className="font-hand text-[1.45rem] leading-snug text-ink/65 dark:text-ink/90" />
        </blockquote>
        <figcaption className="mt-4 border-t border-ink/15 pt-3">
          <p className="font-heading text-sm font-semibold text-ink">— {t.name}</p>
          {t.role && <p className="text-xs text-ink/60">{t.role}</p>}
          {t.courseName && <p className="mt-1 font-mono text-[0.6rem] tracking-[0.15em] text-ink/50 uppercase">{t.courseName}</p>}
        </figcaption>
      </figure>
    );
  };

  return (
    <main className="flex-1 pt-24">
      <PageHero eyebrow={hero.eyebrow} title={hero.title} highlight={hero.highlight} subtitle={hero.subtitle} sheet="Class 03">
        <Chalkboard
          stats={[
            { value: stats?.learners ?? 0, label: "learners reached" },
            { value: platformCount, label: "MOOC platforms" },
            { value: stats?.yearsExperience ?? 0, label: "years teaching" },
          ]}
        />
      </PageHero>

      {/* MOOCs: pages from a lesson notebook */}
      <section id="courses" className="scroll-mt-28 py-14 md:py-20">
        <div className="section-container">
          <SectionHead label="Lesson plans" title={coursesHeading.title} highlight={coursesHeading.highlight} subtitle={coursesHeading.subtitle} />

          {courses.length === 0 && <EmptyState>Courses will appear here soon.</EmptyState>}
          <ScrollReveal stagger={0.07} className={cn("gap-10", PAIR_GRID)}>
            {courses.map((course, i) => {
              const href = course.slug ? itemPath.course(course.slug) : undefined;
              return (
                <article
                  key={course._id}
                  data-reveal
                  className={cn(
                    "bg-ruled group relative flex flex-col bg-paper py-7 pr-6 pl-12 shadow-[0_16px_40px_var(--shadow-color)] transition-transform duration-300 hover:rotate-0! md:pr-8 md:pl-16",
                    pairCell(i, courses.length),
                  )}
                  style={{ rotate: `${TILT[i % TILT.length] * 0.5}deg`, ["--rule" as string]: "1.85rem" }}
                >
                  {/* Red margin and punched holes */}
                  <span aria-hidden className="absolute inset-y-0 left-8 w-[1.5px] bg-[rgba(214,92,92,.55)] md:left-11" />
                  <span aria-hidden className="absolute inset-y-8 left-2.5 flex flex-col justify-between md:left-4">
                    {[0, 1, 2].map((n) => (
                      <span key={n} className="size-3.5 rounded-full bg-background shadow-[inset_0_2px_3px_rgba(0,0,0,0.2)]" />
                    ))}
                  </span>

                  <div className="flex items-start justify-between gap-4">
                    <span className={cn("stamp -rotate-3", PLATFORM_INK[course.platform] ?? "text-muted")}>
                      {course.platform === "other" ? "Course" : course.platform}
                    </span>
                    {course.enrollments > 0 && (
                      <span className="font-hand text-xl leading-none text-muted">
                        <b className="text-2xl text-ink">{formatNumber(course.enrollments)}</b> enrolled
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex gap-5">
                    {course.thumbnail && (
                      <div className="relative hidden aspect-[4/3] w-32 shrink-0 rotate-[3deg] bg-paper p-1.5 shadow-md sm:block">
                        <span className="tape -top-3 left-1/2 w-14 -translate-x-1/2 rotate-[-6deg]" aria-hidden />
                        <div className="relative size-full overflow-hidden">
                          <CoverImage src={course.thumbnail} alt="" />
                        </div>
                      </div>
                    )}
                    <h3 className="font-heading text-xl leading-snug font-semibold text-heading">
                      {href ? (
                        <Link href={href} className="text-inherit underline-offset-4 hover:text-accent hover:underline">
                          {course.title}
                        </Link>
                      ) : (
                        course.title
                      )}
                    </h3>
                  </div>

                  <RichText html={course.description} className="mt-4 flex-1 text-sm leading-[1.85rem] text-muted" />

                  {course.url && course.url !== "#" && (
                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex w-fit items-center gap-1 font-hand text-xl text-accent"
                    >
                      join the class
                      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                </article>
              );
            })}
          </ScrollReveal>
        </div>
      </section>

      <TalksSection talks={talks} heading={talksHeading} archive={archive} />
      <WorkshopsSection workshops={workshops} />
      <StudentProjectsSection projects={studentProjects} />

      {/* Learner voices: sticky notes on the wall */}
      <section className="relative py-14 md:py-20">
        <div aria-hidden className="absolute inset-0 bg-surface-alt dark:bg-[#3a2a1a]/40" />
        <div aria-hidden className="bg-dots absolute inset-0 opacity-50" />
        <div className="section-container relative">
          <SectionHead
            label="From the class"
            title={testimonialsHeading.title}
            highlight={testimonialsHeading.highlight}
            subtitle={testimonialsHeading.subtitle}
            action={testimonials.length > 0 ? <HandNote tilt={4}>pinned up by learners ✎</HandNote> : undefined}
          />

          {testimonials.length === 0 && <EmptyState>Learner stories will appear here soon.</EmptyState>}
          {/* Balanced columns: see stackInto. */}
          {testimonials.length > 0 && (
            <ScrollReveal stagger={0.06} className="pt-2">
              <div className="flex flex-col gap-10 md:hidden">{testimonials.map(renderNote)}</div>
              {[2, 3].map((count) => (
                <div key={count} className={cn("hidden items-start gap-8", count === 2 ? "md:flex lg:hidden" : "lg:flex")}>
                  {stackInto(testimonials, count, noteWeight).map((stack, c) => (
                    <div key={c} className="flex min-w-0 flex-1 flex-col gap-10">
                      {stack.map(({ item, index }) => renderNote(item, index))}
                    </div>
                  ))}
                </div>
              ))}
            </ScrollReveal>
          )}
        </div>
      </section>
    </main>
  );
}

/** A note's rough height: its quote's length plus the name lines. */
const noteWeight = (t: { content?: string }) => 4 + (t.content ?? "").replace(/<[^>]+>/g, "").length / 45;
