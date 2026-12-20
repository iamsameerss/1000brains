// The 404 page: an address that doesn't exist, or an item that was removed.
// A frame missing from the reel, with the split brain as the "0" of 404, and
// the way back: home, About, and the four sections of the portfolio.
// Kept a Server Component: Next.js sends this file along with every page.
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Home, Mail } from "lucide-react";
import SiteShell from "@/components/layout/SiteShell";
import { BrainMark } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import DynamicIcon from "@/components/ui/DynamicIcon";
import { Scribble } from "@/components/studio/Scribble";
import { getPageContent, getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default async function NotFound() {
  const [settings, home] = await Promise.all([getSettings(), getPageContent("home")]);
  const rooms = (home.portfolio.items ?? []).filter((room) => room.link).slice(0, 4);
  const email = settings?.socialLinks?.email;

  return (
    <SiteShell>
      <main className="relative flex-1 overflow-x-clip pt-24">
        <div aria-hidden className="bg-graph mask-fade-b absolute inset-x-0 top-0 h-[36rem] opacity-70" />

        <section className="section-container relative py-14 text-center md:py-20">
          {/* The slate */}
          <p className="enter inline-flex items-center gap-3 rounded-sm border border-ink/15 bg-paper px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.25em] text-muted uppercase shadow-sm">
            <span>Scene 404</span>
            <span aria-hidden className="h-3 w-px bg-ink/20" />
            <span>Take 1</span>
            <span aria-hidden className="h-3 w-px bg-ink/20" />
            <span className="text-accent">Missing</span>
          </p>

          {/* 4 [brain] 4 */}
          <h1 className="enter mt-8 flex items-center justify-center gap-2 font-heading text-[clamp(6rem,4rem+10vw,11rem)] leading-none font-bold text-heading md:gap-4">
            <span className="sr-only">404: page not found</span>
            <span aria-hidden>4</span>
            <span aria-hidden className="group inline-flex translate-y-[0.06em] -rotate-6">
              <BrainMark className="size-[0.95em]" />
            </span>
            <span aria-hidden>4</span>
          </h1>

          <p className="enter relative mx-auto mt-6 w-fit -rotate-2 font-hand text-[clamp(1.75rem,1.4rem+1.5vw,2.6rem)] leading-tight font-bold text-accent">
            Even a thousand brains couldn&rsquo;t find this page.
            <Scribble shape="underline" delay={500} className="absolute -bottom-2 left-0 h-3 w-full" />
          </p>
          <p className="enter mx-auto mt-6 max-w-xl text-pretty text-muted">
            This frame is missing from the reel. The page may have moved, been renamed, or never existed. The address might also have a typo.
          </p>

          <div className="enter mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/">
                <Home />
                Back to the home page
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/about">About Sameer</Link>
            </Button>
          </div>
        </section>

        {rooms.length > 0 && (
          <section aria-labelledby="rooms" className="section-container relative pb-16 md:pb-24">
            <h2 id="rooms" className="mb-6 text-center font-mono text-[0.7rem] tracking-[0.25em] text-muted uppercase">
              Or wander into one of the rooms
            </h2>
            <ul className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {rooms.map((room, i) => (
                <li key={room.link} className={i % 2 ? "lg:translate-y-3" : ""}>
                  <Link
                    href={room.link!}
                    className="group relative flex h-full flex-col rounded-sm border border-ink/10 bg-paper p-5 shadow-[0_10px_30px_var(--shadow-color)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    style={{ rotate: `${[-1.2, 0.8, -0.6, 1.1][i % 4]}deg` }}
                  >
                    <span aria-hidden className="tape -top-3 left-6 w-14 rotate-[-4deg]" />
                    <span className="grid size-10 place-items-center rounded-full bg-accent/10 text-accent">
                      <DynamicIcon name={room.icon} className="size-5" />
                    </span>
                    <span className="mt-4 font-heading text-lg leading-snug font-semibold text-heading">{room.title}</span>
                    {room.text && <span className="mt-1 text-sm leading-relaxed text-muted">{room.text}</span>}
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 font-hand text-xl text-accent">
                      step in
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {email && (
              <p className="mt-12 text-center text-sm text-muted">
                Think something should be here?{" "}
                <a
                  href={`mailto:${email}?subject=${encodeURIComponent("A page on 1000brains is missing")}`}
                  className="inline-flex items-center gap-1 font-medium text-accent underline-offset-4 hover:underline"
                >
                  <Mail className="size-3.5" />
                  Let me know
                </a>
                .
              </p>
            )}
          </section>
        )}
      </main>
    </SiteShell>
  );
}
