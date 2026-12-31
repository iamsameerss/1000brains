"use client";

// About in the studio style: a polaroid portrait, the bio typed on a sheet of
// paper, the journey pencilled down a line, recognitions as certificates,
// scholars on name tags, student projects clipped together and the contact
// form as a letter on ruled paper.
import { useState } from "react";
import { ArrowUpRight, Download, Globe, Mail, MapPin, Paperclip, Send, User } from "lucide-react";
import type { ISiteSettings, Serialized } from "@/types";
import type { PageBlocks } from "@/lib/page-content";
import { CODED_EMAILS } from "@/lib/coded-email";
import { cn } from "@/lib/utils";
import { TRIO_GRID, trioCell } from "@/lib/last-row";
import { stackInto } from "@/lib/stack";
import RichText from "@/components/ui/RichText";
import DynamicIcon from "@/components/ui/DynamicIcon";
import CoverImage from "@/components/ui/CoverImage";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { PageHero } from "@/components/studio/PageHero";
import { SectionHead } from "@/components/studio/SectionHead";
import { ShowMore } from "@/components/studio/ShowMore";
import { HandNote } from "@/components/studio/HandNote";
import { Scribble } from "@/components/studio/Scribble";

const PROJECTS_SHOWN = 6;
const TILT = [-1.4, 1, -0.7, 1.3, -1, 0.6];

/** A text field written on a ruled line. */
const LINE_FIELD =
  "w-full border-0 border-b-2 border-dashed border-ink/25 bg-transparent px-1 pb-1 font-hand text-2xl text-ink placeholder:text-muted/60 focus:border-solid focus:border-accent focus:outline-none";

function Polaroid({ image, name, subtitle }: { image: string; name: string; subtitle: string }) {
  return (
    <div className="relative mx-auto w-full max-w-sm lg:mr-4">
      <figure className="relative rotate-[3deg] bg-[#fdfbf6] p-4 pb-16 shadow-[0_30px_60px_var(--shadow-color)] transition-transform duration-500 hover:rotate-0 dark:bg-[#f1ece2]">
        <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-3deg]" aria-hidden />
        <div className="relative aspect-[4/5] overflow-hidden bg-[#e9e2d4]">
          {image ? <CoverImage src={image} alt={name} className="sepia-[0.15]" /> : <User className="absolute inset-0 m-auto size-20 text-[#23201C]/25" />}
        </div>
        <figcaption className="absolute inset-x-4 bottom-3 text-center font-hand text-[1.7rem] leading-tight text-[#23201C]">{name}</figcaption>
      </figure>
      <HandNote className="absolute -bottom-10 -left-2 max-w-[14rem] text-xl sm:-left-10" tilt={-4}>
        ↑ {subtitle}
      </HandNote>
    </div>
  );
}

export default function AboutView({ settings, content }: { settings: Serialized<ISiteSettings> | null; content: PageBlocks }) {
  const { hero, journey, recognitions, scholars, projects, contact } = content;
  const recognitionGroups = (recognitions?.items ?? []).filter((group) => group.title || group.text);
  const projectItems = projects?.items ?? [];
  const [showAllProjects, setShowAllProjects] = useState(false);
  const visibleProjects = showAllProjects ? projectItems : projectItems.slice(0, PROJECTS_SHOWN);
  const milestones = journey.items ?? [];
  const [formState, setFormState] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [formError, setFormError] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const scholarsList = settings?.phdScholars ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      if (res.ok) {
        setFormSubmitted(true);
        setTimeout(() => setFormSubmitted(false), 3500);
        setFormState({ name: "", email: "", subject: "", message: "", website: "" });
      } else {
        const data = await res.json().catch(() => null);
        setFormError(data?.error || "Your message could not be sent. Please try again or email directly.");
      }
    } catch (err) {
      console.error("Failed to submit contact form", err);
      setFormError("Your message could not be sent. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const bioText = settings?.bio || "";
  const heroTitle = settings?.heroTitle || "Prof. Sameer Sahasrabudhe";
  const heroSubtitle = settings?.heroSubtitle || "Professor of Practice in Design · IIT Gandhinagar";
  const cvUrl = settings?.cvUrl || "#";
  // Only what the admin has filled in: an empty box hides that line.
  const emails = (settings ? [settings.socialLinks?.email, settings.socialLinks?.gmail] : Object.values(CODED_EMAILS)).filter((address) => !!address);
  const blogUrl = settings?.socialLinks?.blog;
  const profileImage = settings?.profileImage || "";

  let blogLabel = blogUrl;
  try {
    if (blogUrl) blogLabel = new URL(blogUrl).hostname;
  } catch {}

  const renderRecognition = (group: (typeof recognitionGroups)[number], i: number) => {
    const entries = (group.text ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
    return (
      <article
        key={`${group.title}-${i}`}
        data-reveal
        className="relative bg-paper p-3 shadow-[0_14px_34px_var(--shadow-color)] transition-transform duration-300 hover:rotate-0!"
        style={{ rotate: `${TILT[i % TILT.length] * 0.6}deg` }}
      >
        <div className="h-full border-2 border-double border-accent/50 p-6 pt-7">
          {/* Seal */}
          <span className="absolute -top-4 -right-3 grid size-16 rotate-12 place-items-center rounded-full bg-accent text-white shadow-md ring-4 ring-accent/25 ring-offset-2 ring-offset-paper">
            <DynamicIcon name={group.icon || "Award"} className="size-6" />
          </span>
          <p className="font-mono text-[0.6rem] tracking-[0.25em] text-muted uppercase">Certificate of</p>
          <h3 className="mt-1 pr-10 font-heading text-2xl font-bold text-heading">{group.title}</h3>
          <ul className="mt-4 space-y-2.5">
            {entries.map((entry) => (
              <li key={entry} className="flex gap-2.5 text-sm leading-relaxed text-muted">
                <span className="text-accent">✦</span>
                <span>{entry}</span>
              </li>
            ))}
          </ul>
        </div>
      </article>
    );
  };

  return (
    <main className="flex-1 pt-24">
      <PageHero eyebrow={hero.eyebrow} title={hero.title} highlight={hero.highlight} subtitle={heroSubtitle} sheet="Hello!">
        <Polaroid image={profileImage} name={heroTitle} subtitle="that's me, on a good day" />
      </PageHero>

      {/* The bio, typed on a sheet of paper */}
      <section className="py-12 md:py-20">
        <div className="section-container">
          <ScrollReveal>
            <article className="relative mx-auto max-w-6xl -rotate-[0.4deg] bg-paper px-7 py-10 shadow-[0_24px_50px_var(--shadow-color)] md:px-14 md:py-14 lg:px-20">
              <span className="tape -top-3 left-12 rotate-[-6deg]" aria-hidden />
              <span className="tape -top-3 right-12 rotate-[5deg]" aria-hidden />
              {/* Opens like the introduction on the home page: slate, role, then the name in the same serif. */}
              <p className="flex flex-wrap items-center gap-3 font-mono text-[0.72rem] tracking-[0.22em] text-muted uppercase">
                <span className="rounded-sm border border-accent px-1.5 py-0.5 text-[0.62rem] text-accent">About me</span>
                {heroSubtitle}
              </p>
              <h2 className="relative mt-4 w-fit font-heading text-headline font-normal text-heading">
                {heroTitle}
                <Scribble shape="double" strokeWidth={3} className="absolute -bottom-3 left-0 h-4 w-full" />
              </h2>
              <RichText
                html={bioText}
                className="mt-9 leading-relaxed text-muted first-letter:float-left first-letter:mr-2 first-letter:font-heading first-letter:text-6xl first-letter:leading-[0.85] first-letter:font-bold first-letter:text-accent"
              />
              <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
                <div className="flex flex-wrap gap-3">
                  <Button asChild size="lg">
                    <a href="#contact">
                      <Mail />
                      Write to me
                    </a>
                  </Button>
                  {cvUrl && cvUrl !== "#" && (
                    <Button asChild size="lg" variant="outline">
                      <a href={cvUrl} target="_blank" rel="noopener noreferrer">
                        <Download />
                        Download CV
                      </a>
                    </Button>
                  )}
                </div>
                <p className="relative font-hand text-4xl text-ink">
                  — Sameer
                  <Scribble shape="underline" strokeWidth={2.5} className="absolute -bottom-1 left-6 h-3 w-[80%]" />
                </p>
              </div>
            </article>
          </ScrollReveal>
        </div>
      </section>

      {/* The journey, pencilled down a line */}
      {milestones.length > 0 && (
        <section className="relative py-14 md:py-20">
          <div aria-hidden className="bg-graph mask-fade-radial absolute inset-0 opacity-60" />
          <div className="section-container relative">
            <SectionHead label="Timeline" title={journey.title} highlight={journey.highlight} subtitle={journey.subtitle} center />
            <ScrollReveal stagger={0.08} className="relative mx-auto max-w-4xl">
              <span aria-hidden className="absolute top-0 bottom-0 left-6 border-l-2 border-dashed border-ink/30 md:left-1/2" />
              <ol className="space-y-10">
                {milestones.map((m, i) => (
                  <li key={i} data-reveal className={cn("relative flex items-center gap-6 pl-16 md:pl-0", i % 2 ? "md:flex-row-reverse" : "")}>
                    <div className={cn("flex-1", i % 2 ? "md:text-left" : "md:text-right")}>
                      <p className="font-hand text-4xl leading-none font-bold text-accent">{m.meta}</p>
                      <p className="mt-1 text-lg font-medium text-ink">{m.title}</p>
                    </div>
                    <span className="logo-blot absolute left-0 grid size-12 place-items-center bg-ink text-background md:static md:shrink-0">
                      <DynamicIcon name={m.icon} className="size-5" />
                    </span>
                    <div className="hidden flex-1 md:block" />
                  </li>
                ))}
              </ol>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Recognitions: certificates */}
      {recognitionGroups.length > 0 && (
        <section className="py-14 md:py-20">
          <div className="section-container">
            <SectionHead label="On the wall" title={recognitions.title} highlight={recognitions.highlight} subtitle={recognitions.subtitle} />
            {/* Balanced columns: see stackInto. */}
            <ScrollReveal stagger={0.07} className="pt-4">
              <div className="flex flex-col gap-10 md:hidden">{recognitionGroups.map(renderRecognition)}</div>
              {[2, 3].map((count) => (
                <div key={count} className={cn("hidden items-start gap-8", count === 2 ? "md:flex lg:hidden" : "lg:flex")}>
                  {stackInto(recognitionGroups, count, recognitionWeight).map((stack, c) => (
                    <div key={c} className="flex min-w-0 flex-1 flex-col gap-10">
                      {stack.map(({ item, index }) => renderRecognition(item, index))}
                    </div>
                  ))}
                </div>
              ))}
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* PhD scholars: name tags */}
      {scholarsList.length > 0 && (
        <section className="relative py-14 md:py-20">
          <div aria-hidden className="bg-dots absolute inset-0 opacity-50" />
          <div className="section-container relative">
            <SectionHead label="The lab family" title={scholars.title} highlight={scholars.highlight} subtitle={scholars.subtitle} />
            <ScrollReveal stagger={0.08} className={cn("gap-8", scholarsList.length === 4 ? "grid sm:grid-cols-2 lg:grid-cols-4" : TRIO_GRID)}>
              {scholarsList.map((scholar, i) => (
                <article
                  key={scholar.name || i}
                  data-reveal
                  className={cn(
                    "flex flex-col overflow-hidden rounded-xl bg-paper shadow-[0_14px_34px_var(--shadow-color)] transition-transform duration-300 hover:rotate-0!",
                    scholarsList.length !== 4 && trioCell(i, scholarsList.length),
                  )}
                  style={{ rotate: `${TILT[(i + 2) % TILT.length]}deg` }}
                >
                  <div className="bg-accent px-5 pt-3 pb-2 text-center text-white">
                    <p className="font-heading text-3xl leading-none font-black tracking-wider uppercase">Hello</p>
                    <p className="font-mono text-[0.6rem] tracking-[0.3em] uppercase opacity-85">my name is</p>
                  </div>
                  <div className="flex-1 px-5 pt-4 pb-5 text-center">
                    <p className="font-hand text-[2.1rem] leading-tight font-bold text-ink">{scholar.name}</p>
                    {scholar.institution && <p className="mt-1 font-mono text-[0.65rem] tracking-[0.15em] text-accent uppercase">{scholar.institution}</p>}
                    {scholar.topic && <p className="mt-3 text-sm leading-relaxed text-muted">{scholar.topic}</p>}
                  </div>
                  <div className="h-2 bg-accent" />
                </article>
              ))}
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Student projects: sheets clipped together */}
      {projectItems.length > 0 && (
        <section className="py-14 md:py-20">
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
      )}

      {/* Contact: a letter */}
      <section id="contact" className="scroll-mt-28 bg-surface-alt py-14 md:py-20">
        <div className="section-container">
          <SectionHead label="Correspondence" title={contact.title} highlight={contact.highlight} subtitle={contact.subtitle} />

          <div className="grid items-start gap-12 lg:grid-cols-[1.4fr_1fr]">
            <ScrollReveal>
              <div className="bg-ruled relative bg-paper px-6 py-8 shadow-[0_24px_50px_var(--shadow-color)] sm:px-10 md:py-10" style={{ ["--rule" as string]: "2.4rem" }}>
                <span aria-hidden className="absolute inset-y-0 left-4 w-[1.5px] bg-[rgba(214,92,92,.5)] sm:left-6" />
                {formSubmitted ? (
                  <div className="py-16 text-center" role="status">
                    <span className="stamp rotate-[-8deg] text-2xl! text-emerald-700 dark:text-emerald-400">Sent ✓</span>
                    <p className="mt-6 font-hand text-3xl text-ink">Thank you for writing!</p>
                    <p className="mt-2 text-muted">I&apos;ll get back to you soon.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Honeypot for spam bots: hidden from people and screen readers. */}
                    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                      <label htmlFor="website">Website</label>
                      <input
                        id="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={formState.website}
                        onChange={(e) => setFormState({ ...formState, website: e.target.value })}
                      />
                    </div>
                    <p className="font-hand text-3xl text-ink">Dear Sameer,</p>
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="name" className="block font-mono text-[0.62rem] tracking-[0.2em] text-muted uppercase">
                          My name is
                        </label>
                        <input
                          id="name"
                          type="text"
                          required
                          maxLength={100}
                          value={formState.name}
                          onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                          className={LINE_FIELD}
                          placeholder="your name"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block font-mono text-[0.62rem] tracking-[0.2em] text-muted uppercase">
                          Write back to
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          maxLength={254}
                          value={formState.email}
                          onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                          className={LINE_FIELD}
                          placeholder="you@example.com"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="subject" className="block font-mono text-[0.62rem] tracking-[0.2em] text-muted uppercase">
                        Subject
                      </label>
                      <input
                        id="subject"
                        type="text"
                        required
                        maxLength={150}
                        value={formState.subject}
                        onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                        className={LINE_FIELD}
                        placeholder="a talk, a collaboration, a course…"
                      />
                    </div>
                    <div>
                      <label htmlFor="message" className="block font-mono text-[0.62rem] tracking-[0.2em] text-muted uppercase">
                        Message
                      </label>
                      <textarea
                        id="message"
                        required
                        maxLength={5000}
                        rows={5}
                        value={formState.message}
                        onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                        className="w-full resize-none border-0 bg-transparent px-1 font-hand text-2xl leading-[2.4rem] text-ink placeholder:text-muted/60 focus:outline-none"
                        placeholder="I'd love to talk about…"
                      />
                    </div>
                    {formError && (
                      <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                        {formError}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <p className="font-hand text-2xl text-muted">warm regards ✎</p>
                      <Button type="submit" size="lg" disabled={submitting}>
                        {submitting ? (
                          <>
                            <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            Sending…
                          </>
                        ) : (
                          <>
                            <Send />
                            Post the letter
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </ScrollReveal>

            {/* Where to find me: an envelope */}
            <ScrollReveal delay={0.1}>
              <div className="relative rotate-[1.5deg] bg-manila p-7 text-ink shadow-[0_20px_44px_var(--shadow-color)]">
                <span className="absolute top-5 right-5 grid h-20 w-16 rotate-6 place-items-center border-2 border-dotted border-accent bg-paper text-accent">
                  <Mail className="size-7" />
                </span>
                <p className="font-mono text-[0.62rem] tracking-[0.25em] text-ink/60 uppercase">Or find me at</p>
                <ul className="mt-6 space-y-5 pr-16">
                  {emails.length > 0 && (
                    <li>
                      <p className="flex items-center gap-2 font-hand text-xl text-ink/70">
                        <Mail className="size-4" /> by post-electronic
                      </p>
                      {/* Coded addresses, not links, so spam bots can't collect them (see lib/coded-email). */}
                      {emails.map((address) => (
                        <p key={address} className="mt-1 font-mono text-sm text-ink">{address}</p>
                      ))}
                    </li>
                  )}
                  {contact.meta && (
                    <li>
                      <p className="flex items-center gap-2 font-hand text-xl text-ink/70">
                        <MapPin className="size-4" /> in person
                      </p>
                      <p className="mt-1 text-sm text-ink">{contact.meta}</p>
                    </li>
                  )}
                  {blogUrl && (
                    <li>
                      <p className="flex items-center gap-2 font-hand text-xl text-ink/70">
                        <Globe className="size-4" /> on the blog
                      </p>
                      <a href={blogUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 font-mono text-sm text-ink hover:text-accent">
                        {blogLabel}
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    </li>
                  )}
                </ul>
                {/* Postmark */}
                <span aria-hidden className="absolute right-8 bottom-6 grid size-20 -rotate-12 place-items-center rounded-full border-2 border-ink/25 font-mono text-[0.5rem] tracking-widest text-ink/40 uppercase">
                  Gandhinagar
                </span>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </main>
  );
}

/** A card's rough height: its heading plus one line per entry. */
const recognitionWeight = (group: { text?: string }) => 3 + (group.text ?? "").split("\n").filter((line) => line.trim()).length;
