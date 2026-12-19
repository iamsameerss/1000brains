"use client";

import type { ICourse, ISiteSettings, ITestimonial, Serialized } from "@/types";
import type { PageBlocks } from "@/lib/page-content";
import GradientTitle from "@/components/ui/GradientTitle";
import RichText from "@/components/ui/RichText";
import EmptyState from "@/components/ui/EmptyState";
import type { BlogPostSummary } from "@/lib/data";
import Link from "next/link";
import { itemPath } from "@/lib/items";
import { motion } from "framer-motion";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { useAnimatedCounter } from "@/hooks/useAnimatedCounter";
import { formatNumber } from "@/lib/utils";
import {
  Users,
  ExternalLink,
  Star,
  Quote,
  PenTool,
  ArrowRight,
} from "lucide-react";

const platformColors: Record<string, string> = {
  NPTEL: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  SWAYAM: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  IITBombayX: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  edX: "bg-red-500/10 text-red-600 dark:text-red-400",
};

function CourseStatCard({
  value,
  label,
  isVisible,
}: {
  value: number;
  label: string;
  isVisible: boolean;
}) {
  const animated = useAnimatedCounter({ end: value, duration: 2500, enabled: isVisible });
  return (
    <div className="text-center">
      <p className="text-3xl md:text-4xl font-heading font-bold gradient-text">
        {formatNumber(animated)}+
      </p>
      <p className="text-sm text-muted font-body mt-1">{label}</p>
    </div>
  );
}

export default function GlobalClassroomView({
  courses: coursesList,
  testimonials: testimonialsList,
  blogPosts: blogList,
  content,
  settings,
}: {
  courses: Serialized<ICourse>[];
  testimonials: Serialized<ITestimonial>[];
  blogPosts: BlogPostSummary[];
  content: PageBlocks;
  settings: Serialized<ISiteSettings> | null;
}) {
  const { hero, courses: coursesHeading, testimonials: testimonialsHeading, blog: blogHeading } = content;
  const stats = settings?.stats;
  const blogUrl = settings?.socialLinks?.blog || "https://ssameers.wordpress.com/";
  const platformCount = new Set(coursesList.map((c) => c.platform)).size;
  const [refCourses, isCoursesVisible] = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.1,
  });
  const [refTestimonials, isTestimonialsVisible] =
    useIntersectionObserver<HTMLDivElement>({ threshold: 0.1 });
  const [refBlog, isBlogVisible] = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.1,
  });
  const [refStats, isStatsVisible] = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.3,
  });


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

        {/* Stats Banner */}
        <section className="py-12 px-6 bg-[var(--surface-alt)]" ref={refStats}>
          <div className="section-container">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <CourseStatCard value={stats?.learners ?? 0} label="Learners Reached" isVisible={isStatsVisible} />
              <CourseStatCard value={platformCount} label="MOOC Platforms" isVisible={isStatsVisible} />
              <CourseStatCard value={stats?.blogVisits ?? 0} label="Blog Visits" isVisible={isStatsVisible} />
              <CourseStatCard value={stats?.yearsExperience ?? 0} label="Years Teaching" isVisible={isStatsVisible} />
            </div>
          </div>
        </section>

        {/* MOOCs Hub */}
        <section id="courses" className="py-20 px-6 scroll-mt-24" ref={refCourses}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isCoursesVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={coursesHeading.title} highlight={coursesHeading.highlight} />
              </h2>
              {coursesHeading.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{coursesHeading.subtitle}</p>}
            </motion.div>

            {coursesList.length === 0 && <EmptyState>Courses will appear here soon.</EmptyState>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {coursesList.map((course, i) => (
                <motion.div
                  key={course._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isCoursesVisible ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6 flex flex-col group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-body font-medium ${
                        platformColors[course.platform] || "bg-gray-500/10 text-gray-500"
                      }`}
                    >
                      {course.platform === "other" ? "Course" : course.platform}
                    </span>
                    {course.enrollments > 0 && (
                      <div className="flex items-center gap-1.5 text-muted">
                        <Users className="w-4 h-4" />
                        <span className="text-sm font-body">
                          {formatNumber(course.enrollments)}
                        </span>
                      </div>
                    )}
                  </div>

                  <h3 className="text-lg font-heading font-semibold mb-2 group-hover:text-accent transition-colors">
                    {course.slug ? (
                      <Link href={itemPath.course(course.slug)!} className="hover:underline underline-offset-4">
                        {course.title}
                      </Link>
                    ) : (
                      course.title
                    )}
                  </h3>

                  <RichText html={course.description} className="text-sm text-muted font-body leading-relaxed mb-4 flex-1" />

                  {course.url && course.url !== "#" && (
                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-accent font-body font-medium group/link"
                    >
                      <span>View Course</span>
                      <ExternalLink className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                    </a>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 px-6 bg-[var(--surface-alt)]" ref={refTestimonials}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isTestimonialsVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={testimonialsHeading.title} highlight={testimonialsHeading.highlight} />
              </h2>
              {testimonialsHeading.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{testimonialsHeading.subtitle}</p>}
            </motion.div>

            {testimonialsList.length === 0 && <EmptyState>Learner stories will appear here soon.</EmptyState>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonialsList.map((testimonial, i) => (
                <motion.div
                  key={testimonial._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isTestimonialsVisible ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6"
                >
                  <Quote className="w-8 h-8 text-accent/20 mb-3" />

                  <RichText html={testimonial.content} className="text-foreground font-body leading-relaxed mb-4 italic" />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-heading font-semibold text-sm">
                        {testimonial.name}
                      </p>
                      <p className="text-xs text-muted font-body">
                        {testimonial.role}
                      </p>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star
                          key={j}
                          className={`w-3.5 h-3.5 ${
                            j < (testimonial.rating ?? 0)
                              ? "text-amber-400 fill-amber-400"
                              : "text-muted/20"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Blog Integration */}
        <section id="blog" className="py-20 px-6 scroll-mt-24" ref={refBlog}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isBlogVisible ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">
                <GradientTitle title={blogHeading.title} highlight={blogHeading.highlight} />
              </h2>
              {blogHeading.subtitle && <p className="text-muted font-body max-w-lg mx-auto">{blogHeading.subtitle}</p>}
            </motion.div>

            {blogList.length === 0 && (
              <EmptyState>
                Read the latest posts on{" "}
                <a href={blogUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  the blog
                </a>
                .
              </EmptyState>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogList.map((post, i) => (
                <Link key={post.id} href={post.url} className="block">
                  <motion.article
                    initial={{ opacity: 0, y: 20 }}
                    animate={isBlogVisible ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card p-6 group cursor-pointer h-full"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <PenTool className="w-4 h-4 text-accent" />
                      <span className="text-xs text-muted font-body">{post.date}</span>
                    </div>
                    <h3 className="font-heading font-semibold mb-2 group-hover:text-accent transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted font-body mb-4">
                      {post.excerpt}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm text-accent font-body font-medium">
                      Read more
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </motion.article>
                </Link>
              ))}
            </div>
            {blogList.length > 0 && (
              <div className="text-center mt-10">
                <Link
                  href="/global-classroom/blog"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--border)] font-body font-medium text-sm hover:border-accent hover:text-accent transition-colors"
                >
                  View all posts
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
