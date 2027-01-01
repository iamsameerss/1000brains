// The four doors into the site, each drawn in its own medium: a clapperboard for
// the work, a chalkboard for teaching, a blueprint for invitations (and
// research) and a paper collage for the stories. Titles, text and tags
// come from the admin; the medium is picked from the card's link.
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlockItem, PageBlock } from "@/lib/page-content";
import { cn } from "@/lib/utils";
import { InViewTitle } from "@/components/motion/InViewTitle";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { HandNote } from "@/components/studio/HandNote";
import DynamicIcon from "@/components/ui/DynamicIcon";

type Medium = "clapper" | "blueprint" | "chalk" | "collage";

function mediumFor(link = "", index: number): Medium {
  if (link.startsWith("/visual-narrative")) return "clapper";
  if (link.startsWith("/edtech-lab") || link.startsWith("/about")) return "blueprint";
  if (link.startsWith("/global-classroom")) return "chalk";
  if (link.startsWith("/interdisciplinary") || link.startsWith("/blog")) return "collage";
  return (["clapper", "blueprint", "chalk", "collage"] as const)[index % 4];
}

const tagsOf = (card: BlockItem) => (card.meta ?? "").split(",").map((t) => t.trim()).filter(Boolean);
const pad = (n: number) => String(n).padStart(2, "0");

function Clapper({ card, index }: { card: BlockItem; index: number }) {
  return (
    <div className="relative h-full pt-9">
      {/* The clapper sticks: they open a little on hover */}
      <div className="absolute inset-x-0 top-0 h-10 origin-[0.6rem_100%] -rotate-3 rounded-t-md bg-clapper shadow-md transition-transform duration-300 ease-out group-hover:-rotate-[14deg]" />
      <div className="absolute inset-x-0 top-9 h-3 bg-clapper opacity-90" />
      <div className="flex h-full flex-col rounded-b-xl bg-film p-6 pt-8 text-[#f1ead9] md:p-8">
        <div className="grid grid-cols-3 border border-white/25 font-mono text-[0.62rem] tracking-[0.2em] uppercase">
          {[
            ["Roll", "A" + pad(index + 1)],
            ["Scene", pad(index + 1)],
            ["Take", "1000"],
          ].map(([k, v]) => (
            <div key={k} className="border-r border-white/25 p-2 last:border-r-0">
              <p className="text-white/50">{k}</p>
              <p className="mt-0.5 font-hand text-xl tracking-normal normal-case">{v}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 font-mono text-[0.62rem] tracking-[0.2em] text-white/50 uppercase">Production</p>
        <h3 className="mt-1 font-heading text-3xl font-bold text-white md:text-4xl">{card.title}</h3>
        {card.text && <p className="mt-2 font-hand text-2xl leading-tight text-white/75">{card.text}</p>}
        <p className="mt-auto pt-6 font-mono text-[0.62rem] tracking-[0.2em] text-white/50 uppercase">
          Cast: <span className="text-accent-light">{tagsOf(card).join(" · ")}</span>
        </p>
      </div>
    </div>
  );
}

function Blueprint({ card, index }: { card: BlockItem; index: number }) {
  return (
    <div
      className="relative flex h-full flex-col overflow-hidden rounded-xl bg-blueprint p-6 text-white md:p-8"
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.14) 1px, transparent 1px), linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
        backgroundSize: "4rem 4rem, 4rem 4rem, 1rem 1rem, 1rem 1rem",
      }}
    >
      <div className="flex items-start justify-between">
        {/* The icon, measured like a drawing */}
        <div className="relative">
          <div className="grid size-20 place-items-center border-2 border-dashed border-white/60 transition-transform duration-500 group-hover:rotate-90">
            <DynamicIcon name={card.icon} className="size-9 transition-transform duration-500 group-hover:-rotate-90" />
          </div>
          <span className="absolute -bottom-5 left-0 flex w-20 items-center font-mono text-[0.55rem] text-white/60">
            <span className="h-px flex-1 bg-white/50" />
            <span className="px-1">80</span>
            <span className="h-px flex-1 bg-white/50" />
          </span>
        </div>
        <p className="border border-white/40 px-2 py-1 font-mono text-[0.6rem] tracking-[0.2em] uppercase">Sheet {pad(index + 1)}</p>
      </div>
      <h3 className="mt-10 font-mono text-2xl font-bold tracking-tight text-white uppercase md:text-3xl">{card.title}</h3>
      {card.text && <p className="mt-2 font-hand text-2xl leading-tight text-white/80">— {card.text}</p>}
      <ul className="mt-auto space-y-1 pt-6 font-mono text-xs text-white/80">
        {tagsOf(card).map((tag, i) => (
          <li key={tag}>
            <span className="text-white/45">{String.fromCharCode(65 + i)}.</span> {tag}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chalkboard({ card }: { card: BlockItem }) {
  return (
    <div className="relative flex h-full flex-col rounded-xl border-[12px] border-[#8a5a35] bg-chalk p-6 text-[#f3f1ea] shadow-[inset_0_0_60px_rgba(0,0,0,0.35)] md:p-8 dark:border-[#5e3d24]">
      <div className="flex items-center justify-between font-hand text-xl text-white/60">
        <span>Today&apos;s lesson</span>
        <span>{new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
      </div>
      <h3 className="mt-4 font-hand text-[2.6rem] leading-none font-bold text-white [text-shadow:0_0_1px_rgba(255,255,255,.6)]">
        {card.title}
      </h3>
      <div className="mt-2 h-[3px] w-2/3 rounded-full bg-white/50 transition-[width] duration-500 group-hover:w-full" />
      {card.text && <p className="mt-4 font-hand text-2xl leading-tight text-white/80">{card.text}</p>}
      <ul className="mt-auto space-y-0.5 pt-6 font-hand text-xl text-[#f6d58e]">
        {tagsOf(card).map((tag) => (
          <li key={tag}>✓ {tag}</li>
        ))}
      </ul>
      {/* Chalk tray */}
      <div className="absolute inset-x-6 -bottom-[18px] h-2 rounded-sm bg-[#6f4628]">
        <span className="absolute -top-1.5 left-8 h-2 w-8 rounded-full bg-white/90" />
        <span className="absolute -top-1.5 left-20 h-2 w-5 rounded-full bg-[#f6d58e]" />
      </div>
    </div>
  );
}

function Collage({ card }: { card: BlockItem }) {
  const scraps = ["bg-[#f6d58e] text-ink", "bg-primary text-white", "bg-accent text-white", "bg-[#cfe0d0] text-ink"];
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-xl bg-paper p-6 md:p-8">
      <div className="absolute inset-0 bg-dots opacity-60" />
      {/* Stamp */}
      <div className="absolute top-5 right-5 grid size-16 rotate-12 md:size-20 place-items-center rounded-full border-[3px] border-double border-accent text-accent transition-transform duration-500 group-hover:rotate-[30deg]">
        <DynamicIcon name={card.icon} className="size-7" />
      </div>
      <div className="relative mt-16 w-fit max-w-[85%] -rotate-2 md:mt-10 bg-surface px-4 py-3 shadow-md [clip-path:polygon(0_4%,8%_0,20%_5%,35%_0,52%_4%,70%_0,86%_5%,100%_1%,99%_96%,84%_100%,66%_95%,48%_100%,30%_95%,12%_100%,0_96%)]">
        <h3 className="font-heading text-3xl font-bold text-heading md:text-4xl">{card.title}</h3>
      </div>
      <span className="tape -top-1 left-10 rotate-[-8deg]" aria-hidden />
      {card.text && (
        <p className="relative mt-4 ml-3 rotate-1 font-hand text-2xl leading-tight text-ink/80">{card.text}</p>
      )}
      <div className="relative mt-auto flex flex-wrap gap-2 pt-6">
        {tagsOf(card).map((tag, i) => (
          <span
            key={tag}
            className={cn("px-2.5 py-1 font-mono text-[0.68rem] tracking-wider uppercase shadow-sm transition-transform duration-300 group-hover:rotate-0", scraps[i % scraps.length])}
            style={{ rotate: `${[-4, 3, -2, 5][i % 4]}deg` }}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

const RENDER: Record<Medium, (props: { card: BlockItem; index: number }) => React.ReactNode> = {
  clapper: Clapper,
  blueprint: Blueprint,
  chalk: Chalkboard,
  collage: Collage,
};

export default function PortfolioCards({ block }: { block: PageBlock }) {
  const cards = block.items ?? [];

  return (
    <section id="doors" className="relative scroll-mt-24 py-14 md:py-20">
      <div className="section-container">
        <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-4 font-mono text-xs tracking-[0.25em] text-accent uppercase">Start here</p>
            <InViewTitle text={block.title ?? ""} highlight={block.highlight} className="font-heading text-display font-bold text-heading" />
          </div>
          {block.subtitle && (
            <HandNote className="max-w-xs md:text-right" tilt={-2}>
              {block.subtitle}
            </HandNote>
          )}
        </div>

        <ScrollReveal stagger={0.1} className="grid gap-x-8 gap-y-14 md:grid-cols-2">
          {cards.map((card, i) => {
            const Medium = RENDER[mediumFor(card.link, i)];
            return (
              <Link
                key={`${card.title}-${i}`}
                data-reveal
                href={card.link || "/"}
                className="group relative block min-h-[24rem] outline-none transition-transform duration-300 ease-out hover:-translate-y-1.5 focus-visible:ring-2 focus-visible:ring-ring"
                style={{ rotate: `${[-0.8, 0.9, 0.7, -0.9][i % 4]}deg` }}
              >
                <div className="h-full drop-shadow-[0_18px_30px_var(--shadow-color)]">
                  <Medium card={card} index={i} />
                </div>
                <span className="absolute -right-3 -bottom-3 z-10 grid size-12 place-items-center rounded-full bg-accent text-white shadow-lg transition-transform duration-300 group-hover:rotate-45 group-hover:scale-110">
                  <ArrowUpRight className="size-5" />
                </span>
              </Link>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
