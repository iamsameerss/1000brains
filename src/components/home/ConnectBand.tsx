// Closing call to action, after the platform landing's CTA band (a soft light
// from below over a faded grid).
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { InViewTitle } from "@/components/motion/InViewTitle";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Button } from "@/components/ui/button";

export default function ConnectBand({ email }: { email: string }) {
  return (
    <section className="section-container pt-24 pb-4 md:pt-32 md:pb-8">
      <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-primary px-6 py-20 text-center text-white md:px-16 md:py-28 dark:border dark:border-card-border dark:bg-surface">
        <div className="absolute inset-0 -z-10 bg-grid opacity-30 mask-fade-radial [--pattern:rgba(255,255,255,0.12)]" />
        <div className="absolute -bottom-1/2 left-1/2 -z-10 size-[44rem] -translate-x-1/2 bg-glow opacity-90" />
        <p className="mb-5 font-mono text-xs tracking-[0.25em] text-accent-light uppercase">Let&apos;s connect</p>
        <InViewTitle text="Teach, build, film or" highlight="collaborate?"
          highlightClassName="bg-gradient-to-r from-accent-light to-accent bg-clip-text text-transparent"
          className="mx-auto max-w-3xl font-heading text-display font-bold text-white" />
        <ScrollReveal delay={0.15}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="xl">
              <Link href="/about">
                About &amp; connect
                <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline" className="border-white/25 bg-white/10 text-white hover:border-white/50 hover:text-white">
              <a href={`mailto:${email}`}>
                <Mail />
                {email}
              </a>
            </Button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
