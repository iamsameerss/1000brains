"use client";

// Shown when a page crashes, for example when the database doesn't answer.
// It replaces the page (navbar and footer included), so it brings its own
// way home. "Try again" re-fetches and re-renders the page.
import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";
import { Logo, BrainMark } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String((error as { digest?: unknown }).digest ?? "") : "";

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative flex min-h-svh flex-1 flex-col overflow-x-clip">
      <div aria-hidden className="bg-graph mask-fade-radial pointer-events-none absolute inset-0 opacity-70" />
      <title>Something went wrong | Sameer Sahasrabudhe</title>

      <header className="section-container relative flex h-20 items-center">
        <Logo text="1000brains" />
      </header>

      <section className="section-container relative flex flex-1 items-center justify-center py-12">
        <div className="relative w-full max-w-lg -rotate-[0.6deg] rounded-sm bg-paper px-6 py-10 text-center shadow-[0_24px_60px_var(--shadow-color)] sm:px-10">
          <span aria-hidden className="tape -top-3 left-1/2 w-24 -translate-x-1/2 rotate-[-3deg]" />

          <div className="group mx-auto w-fit">
            <BrainMark className="size-24" />
          </div>

          <p className="mt-6 font-mono text-[0.65rem] tracking-[0.25em] text-muted uppercase">Error · something went wrong</p>
          <h1 className="mt-3 font-heading text-3xl font-bold text-heading md:text-4xl">A wire crossed somewhere</h1>
          <p className="mt-2 -rotate-1 font-hand text-2xl text-accent">between art and science</p>
          <p className="mx-auto mt-5 max-w-sm text-pretty text-muted">
            It&rsquo;s not you: this page couldn&rsquo;t load just now. Trying again usually fixes it. If it keeps happening, try again in a few minutes.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" size="lg" onClick={() => retry()}>
              <RotateCcw />
              Try again
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/">
                <Home />
                Home page
              </Link>
            </Button>
          </div>

          {digest && <p className="mt-8 font-mono text-[0.65rem] tracking-wide text-muted/80">Error code: {digest}</p>}
        </div>
      </section>
    </main>
  );
}
