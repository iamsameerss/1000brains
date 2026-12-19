"use client";

import { useState } from "react";
import type { ISiteSettings, Serialized } from "@/types";
import type { PageBlocks } from "@/lib/page-content";
import GradientTitle from "@/components/ui/GradientTitle";
import RichText from "@/components/ui/RichText";
import DynamicIcon from "@/components/ui/DynamicIcon";
import CoverImage from "@/components/ui/CoverImage";
import { motion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import {
  Download,
  GraduationCap,
  Mail,
  MapPin,
  Send,
  Globe,
  User,
  Building,
  CheckCircle,
  ExternalLink,
  FolderOpen,
} from "lucide-react";

const PROJECTS_SHOWN = 6;

export default function AboutView({
  settings,
  content,
}: {
  settings: Serialized<ISiteSettings> | null;
  content: PageBlocks;
}) {
  const { hero, journey, recognitions, scholars, projects, contact } = content;
  const recognitionGroups = (recognitions?.items ?? []).filter((group) => group.title || group.text);
  const projectItems = projects?.items ?? [];
  const [showAllProjects, setShowAllProjects] = useState(false);
  const visibleProjects = showAllProjects ? projectItems : projectItems.slice(0, PROJECTS_SHOWN);
  const milestones = journey.items ?? [];
  const [formState, setFormState] = useState({ name: "", email: "", message: "", website: "" });
  const [formError, setFormError] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refBio, isBioVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.2 });
  const [refTimeline, isTimelineVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.1 });
  const [refScholars, isScholarsVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.1 });
  const [refContact, isContactVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.1 });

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
        setFormState({ name: "", email: "", message: "", website: "" });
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
  const email1 = settings?.socialLinks?.email || "sameerss@iitgn.ac.in";
  const email2 = settings?.socialLinks?.gmail || "iamsameerss@gmail.com";
  const blogUrl = settings?.socialLinks?.blog || "https://ssameers.wordpress.com/";
  const profileImage = settings?.profileImage || "";

  // clean label for blog card
  let blogLabel = "ssameers.wordpress.com";
  try {
    const parsed = new URL(blogUrl);
    blogLabel = parsed.hostname;
  } catch {}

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
            </motion.div>
          </div>
        </section>

        {/* Bio */}
        <section className="py-12 px-6" ref={refBio}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isBioVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="glass-card p-8 md:p-12"
            >
              <div className="flex flex-col md:flex-row gap-8">
                <div className="flex-shrink-0">
                  <div className="relative overflow-hidden w-40 h-40 md:w-48 md:h-48 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center border border-[var(--card-border)]">
                    {profileImage ? (
                      <CoverImage src={profileImage} alt={heroTitle} />
                    ) : (
                      <User className="w-16 h-16 text-primary/30" />
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl md:text-3xl font-heading font-bold mb-2">
                    {heroTitle}
                  </h2>
                  <p className="text-accent font-body font-medium mb-4">
                    {heroSubtitle}
                  </p>
                  <RichText html={bioText} className="text-muted font-body leading-relaxed mb-6" />

                  <div className="flex flex-wrap gap-3">
                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-accent !text-white font-body font-medium text-sm hover:bg-accent-dark transition-colors shadow-lg shadow-accent/20"
                    >
                      <Mail className="w-4 h-4" />
                      Get in Touch
                    </a>
                    {cvUrl && cvUrl !== "#" && (
                      <a
                        href={cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] font-body font-medium text-sm hover:border-accent/40 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Download CV
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Recognition Timeline */}
        {milestones.length > 0 && (
        <section className="py-20 px-6 bg-[var(--surface-alt)]" ref={refTimeline}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isTimelineVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={journey.title} highlight={journey.highlight} />
              </h2>
              {journey.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{journey.subtitle}</p>}
            </motion.div>

            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-[var(--border)] hidden md:block" />

              <div className="space-y-8">
                {milestones.map((milestone, i) => {
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                      animate={isTimelineVisible ? { opacity: 1, x: 0 } : {}}
                      transition={{ delay: i * 0.15 }}
                      className={`flex flex-col md:flex-row items-start md:items-center gap-4 ${
                        i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                      }`}
                    >
                      <div
                        className={`flex-1 ${
                          i % 2 === 0 ? "md:text-right" : "md:text-left"
                        }`}
                      >
                        <div className="glass-card p-5 inline-block">
                          <p className="text-accent font-heading font-bold text-lg mb-1">
                            {milestone.meta}
                          </p>
                          <p className="text-foreground font-body font-medium">
                            {milestone.title}
                          </p>
                        </div>
                      </div>

                      <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center flex-shrink-0 shadow-lg shadow-accent/20 z-10">
                        <DynamicIcon name={milestone.icon} className="w-5 h-5 text-white" />
                      </div>

                      <div className="flex-1 hidden md:block" />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        )}

        {/* Awards & recognition */}
        {recognitionGroups.length > 0 && (
          <section className="py-20 px-6">
            <div className="section-container">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                className="text-center mb-12"
              >
                <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                  <GradientTitle title={recognitions.title} highlight={recognitions.highlight} />
                </h2>
                {recognitions.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{recognitions.subtitle}</p>}
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recognitionGroups.map((group, i) => {
                  const entries = (group.text ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
                  return (
                    <motion.div
                      key={`${group.title}-${i}`}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ delay: Math.min(i % 3, 2) * 0.1 }}
                      className="glass-card p-6"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/15 flex items-center justify-center flex-shrink-0">
                          <DynamicIcon name={group.icon || "Award"} className="w-5 h-5 text-accent" />
                        </div>
                        <h3 className="font-heading font-semibold text-lg">{group.title}</h3>
                      </div>
                      <ul className="space-y-2.5">
                        {entries.map((entry) => (
                          <li key={entry} className="flex gap-2.5 text-sm text-muted font-body leading-relaxed">
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent/60 flex-shrink-0" />
                            <span>{entry}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* PhD Scholars */}
        {scholarsList.length > 0 && (
        <section className="py-20 px-6" ref={refScholars}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isScholarsVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={scholars.title} highlight={scholars.highlight} />
              </h2>
              {scholars.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{scholars.subtitle}</p>}
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {scholarsList.map((scholar, i) => (
                <motion.div
                  key={scholar.name || i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isScholarsVisible ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-4 border border-[var(--card-border)]">
                    <GraduationCap className="w-7 h-7 text-primary/50" />
                  </div>
                  <h3 className="font-heading font-semibold mb-1">
                    {scholar.name}
                  </h3>
                  <p className="text-xs text-accent font-body flex items-center justify-center gap-1 mb-2">
                    <Building className="w-3 h-3" />
                    {scholar.institution}
                  </p>
                  <p className="text-sm text-muted font-body">{scholar.topic}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        )}

        {/* Contact Form */}
        {/* Student projects */}
        {projectItems.length > 0 && (
          <section className="py-20 px-6">
            <div className="section-container">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                className="text-center mb-12"
              >
                <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                  <GradientTitle title={projects.title} highlight={projects.highlight} />
                </h2>
                {projects.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{projects.subtitle}</p>}
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleProjects.map((project, i) => (
                  <motion.div
                    key={`${project.title}-${i}`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: Math.min(i % 3, 2) * 0.1 }}
                    className="glass-card p-6 flex flex-col group transition-all duration-300 hover:border-accent/40"
                  >
                    <div className="flex items-center gap-2 mb-3 text-xs text-accent font-body">
                      <FolderOpen className="w-3.5 h-3.5" />
                      {project.meta}
                    </div>
                    <h3 className="font-heading font-semibold mb-2 leading-snug group-hover:text-accent transition-colors">
                      {project.title}
                    </h3>
                    {project.text && (
                      <p className="text-sm text-muted font-body leading-relaxed whitespace-pre-line mb-4">{project.text}</p>
                    )}
                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-flex items-center gap-1.5 text-sm font-body font-medium"
                      >
                        View project
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </motion.div>
                ))}
              </div>

              {projectItems.length > PROJECTS_SHOWN && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllProjects((value) => !value)}
                    className="px-5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-body font-medium hover:border-accent/40 hover:text-accent transition-colors cursor-pointer"
                  >
                    {showAllProjects ? "Show fewer" : `Show all ${projectItems.length} projects`}
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        <section id="contact" className="py-20 px-6 bg-[var(--surface-alt)]" ref={refContact}>
          <div className="section-container max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isContactVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={contact.title} highlight={contact.highlight} />
              </h2>
              {contact.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{contact.subtitle}</p>}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isContactVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 }}
              className="glass-card p-8"
            >
              {formSubmitted ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                  <h3 className="text-xl font-heading font-semibold mb-2">
                    Message Sent!
                  </h3>
                  <p className="text-muted font-body">
                    Thank you for reaching out. We&apos;ll get back to you soon.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Honeypot for spam bots: hidden from people and screen readers. */}
                  <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-sm font-body font-medium mb-2"
                      >
                        Name
                      </label>
                      <input
                        id="name"
                        type="text"
                        required
                        maxLength={100}
                        value={formState.name}
                        onChange={(e) =>
                          setFormState({ ...formState, name: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-body text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-all"
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-body font-medium mb-2"
                      >
                        Email
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        maxLength={254}
                        value={formState.email}
                        onChange={(e) =>
                          setFormState({ ...formState, email: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-body text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-all"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-body font-medium mb-2"
                    >
                      Message
                    </label>
                    <textarea
                      id="message"
                      required
                      maxLength={5000}
                      rows={5}
                      value={formState.message}
                      onChange={(e) =>
                        setFormState({ ...formState, message: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-body text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-all resize-none"
                      placeholder="Tell us about your inquiry..."
                    />
                  </div>
                  {formError && (
                    <p role="alert" className="text-sm font-body text-red-600 dark:text-red-400">
                      {formError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-accent text-white font-body font-medium text-sm hover:bg-accent-dark transition-colors disabled:opacity-50 shadow-lg shadow-accent/20 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>

            {/* Social / Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
              {/* Email Card (shows both) */}
              <div className="glass-card p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent flex-shrink-0 mt-0.5">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="overflow-hidden w-full">
                  <p className="text-xs text-muted font-body mb-1">Email</p>
                  <a href={`mailto:${email1}`} className="block text-sm font-body font-medium hover:text-accent transition-colors truncate">
                    {email1}
                  </a>
                  {email2 && (
                    <a href={`mailto:${email2}`} className="block text-sm font-body font-medium hover:text-accent transition-colors truncate mt-1">
                      {email2}
                    </a>
                  )}
                </div>
              </div>

              {/* Location Card */}
              {contact.meta && (
              <div className="glass-card p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="overflow-hidden w-full">
                  <p className="text-xs text-muted font-body">Location</p>
                  <p className="text-sm font-body font-medium truncate">
                    {contact.meta}
                  </p>
                </div>
              </div>
              )}

              {/* Blog Card */}
              <a
                href={blogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card p-4 flex items-center gap-3 hover:border-accent/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div className="overflow-hidden w-full">
                  <p className="text-xs text-muted font-body">Blog</p>
                  <p className="text-sm font-body font-medium truncate">
                    {blogLabel}
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
