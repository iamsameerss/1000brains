// The closing call to action as a postcard: a handwritten note on the left,
// a stamp, a postmark and the "address" (the contact form and the About page) on the right.
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { CONTACT_HREF } from "@/lib/coded-email";
import { BrainMark } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Scribble } from "@/components/studio/Scribble";

export default function ConnectBand() {
  return (
    <section className="section-container pt-16 pb-12 md:pt-24 md:pb-16">
      <ScrollReveal>
        <div className="relative mx-auto max-w-5xl rotate-[1deg] bg-paper shadow-[0_30px_60px_var(--shadow-color),0_2px_4px_rgba(0,0,0,0.06)] transition-transform duration-500 hover:rotate-0">
          <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-2" aria-hidden />
          {/* Airmail edge */}
          <div aria-hidden className="h-2.5 bg-[repeating-linear-gradient(-45deg,var(--accent)_0_14px,transparent_14px_28px,var(--primary)_28px_42px,transparent_42px_56px)]" />

          <div className="grid md:grid-cols-[1.2fr_1fr]">
            {/* The message */}
            <div className="border-b border-dashed border-border p-8 md:border-r md:border-b-0 md:p-12">
              <p className="font-mono text-xs tracking-[0.25em] text-accent uppercase">Let&apos;s connect</p>
              <p className="mt-5 font-hand text-[clamp(2rem,1.6rem+1.8vw,3rem)] leading-[1.05] font-bold text-ink">
                Teaching, a film, a design problem, or a wild idea —{" "}
                <span className="relative inline-block whitespace-nowrap text-accent">
                  write to me.
                  <Scribble shape="underline" delay={400} className="absolute -bottom-1 left-0 h-3 w-full" />
                </span>
              </p>
              <p className="mt-6 -rotate-2 font-hand text-2xl text-muted">— Sameer</p>
            </div>

            {/* Stamp, postmark and address */}
            <div className="relative p-8 md:p-12">
              <div className="flex items-start justify-between">
                <span className="grid size-24 -rotate-12 place-items-center rounded-full border-2 border-dashed border-primary/40 text-center font-mono text-[0.55rem] leading-tight tracking-[0.18em] text-primary/60 uppercase">
                  1000 brains
                  <br />
                  IIT · GN
                </span>
                {/* Stamp: a dotted paper edge reads as perforation */}
                <div className="rotate-3 bg-paper p-1 shadow-sm">
                  <div className="flex size-20 flex-col items-center justify-center gap-0.5 border-2 border-accent/50 bg-accent/10 outline outline-1 outline-offset-2 outline-accent/30">
                    <BrainMark className="size-11" />
                    <span className="font-mono text-[0.55rem] font-bold tracking-widest text-accent">₹ 1000</span>
                  </div>
                </div>
              </div>

              <p className="mt-8 font-hand text-2xl text-muted">To,</p>
              <ul className="mt-1">
                <li className="border-b border-border py-3">
                  <Button asChild size="lg">
                    <Link href={CONTACT_HREF}>
                      <Mail />
                      Send me a message
                    </Link>
                  </Button>
                </li>
                <li className="border-b border-border py-3">
                  <Button asChild variant="link" className="h-auto px-0 text-base">
                    <Link href="/about">
                      About &amp; connect
                      <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />
                    </Link>
                  </Button>
                </li>
                <li className="border-b border-border py-3 font-hand text-xl text-muted">IIT Gandhinagar, Gujarat</li>
              </ul>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
