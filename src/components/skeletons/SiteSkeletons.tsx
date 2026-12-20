// Loading placeholders for the public pages. Each one keeps the shape of the
// page it stands in for (the hero with its artwork, the section headings, the
// cards and prints), so nothing jumps when the real page arrives. The navbar
// and footer stay real: the loading files wrap these in SiteShell.
import { cn } from "@/lib/utils";
import { Bone } from "@/components/ui/skeleton";

const TILTS = [-2, 1.5, -1, 2, -1.5, 1];
const paperShadow = "shadow-[0_18px_40px_var(--shadow-color),0_1px_3px_rgba(0,0,0,0.06)]";

/* ---------- Hero ---------- */

export type ArtShape = "strip" | "board" | "record" | "journal" | "polaroid";

/** The artwork beside the hero text, in the shape of each page's own piece. */
export function ArtSkeleton({ shape }: { shape: ArtShape }) {
  if (shape === "polaroid") {
    return (
      <div className={cn("relative mx-auto w-full max-w-sm rotate-[3deg] bg-paper p-3 pb-5", paperShadow)}>
        <span aria-hidden className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-3deg]" />
        <Bone className="aspect-[4/5] w-full rounded-none" />
        <Bone className="mx-auto mt-5 h-5 w-44" />
      </div>
    );
  }
  if (shape === "journal") {
    return (
      <div className={cn("relative mx-auto w-full max-w-xs rotate-[3deg] rounded-md bg-paper p-6", paperShadow)}>
        <Bone className="h-2.5 w-32" />
        <Bone className="mt-4 h-6 w-40" />
        <div className="mt-10 space-y-3">
          <Bone className="h-2.5 w-20" />
          <Bone className="h-8 w-36" />
          <Bone className="h-2.5 w-24" />
          <Bone className="h-8 w-20" />
        </div>
        <Bone className="mt-8 h-8 w-32 rounded-full" />
      </div>
    );
  }
  if (shape === "record") {
    return (
      <div className={cn("relative mx-auto grid aspect-square w-full max-w-md place-items-center rounded-md bg-paper p-8", paperShadow)}>
        <Bone className="aspect-square w-4/5 rounded-full" />
      </div>
    );
  }
  if (shape === "board") {
    return (
      <div className={cn("relative mx-auto w-full max-w-lg -rotate-[1.5deg] rounded-md bg-paper p-6 md:p-8", paperShadow)}>
        <span aria-hidden className="tape -top-3 left-10 rotate-[-4deg]" />
        <Bone className="h-3 w-28" />
        <div className="mt-8 space-y-5">
          {["w-32", "w-24", "w-28"].map((w, i) => (
            <div key={i} className="flex items-center justify-between gap-6">
              <Bone className={cn("h-3", w)} />
              <Bone className="h-6 w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  // A strip of film frames.
  return (
    <div className={cn("relative mx-auto w-full max-w-xl -rotate-[3deg] rounded-sm bg-paper p-4", paperShadow)}>
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Bone key={i} className="aspect-[4/3] w-full rounded-sm" />
        ))}
      </div>
    </div>
  );
}

/** The top of an inner page: the slate, the big title, the subtitle and the artwork. */
export function HeroSkeleton({ art }: { art?: ArtShape }) {
  return (
    <section className="relative overflow-hidden pt-10 pb-10 md:pt-14 md:pb-24">
      <div aria-hidden className="bg-graph mask-fade-b absolute inset-x-0 top-0 h-[70%] opacity-60" />
      <div className={cn("section-container relative grid items-center gap-12", art && "lg:grid-cols-[1.05fr_0.95fr]")}>
        <div>
          <div className="mb-6 flex items-center gap-3">
            <Bone className="h-5 w-16 rounded-sm" />
            <Bone className="h-3 w-56 max-w-[60%]" />
          </div>
          <Bone className="h-[clamp(2.5rem,1.6rem+4vw,5rem)] w-[85%]" />
          <Bone className="mt-3 h-[clamp(2.5rem,1.6rem+4vw,5rem)] w-[55%]" />
          <div className="mt-8 max-w-2xl space-y-3">
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-11/12" />
            <Bone className="h-4 w-2/3" />
          </div>
        </div>
        {art && <ArtSkeleton shape={art} />}
      </div>
    </section>
  );
}

/** The home page hero: the name, the trait line, the lead and the print stack. */
export function HomeHeroSkeleton() {
  return (
    <section className="relative isolate overflow-hidden pt-28 pb-20 md:pt-32 lg:min-h-[100svh]">
      <div aria-hidden className="absolute inset-0 -z-10 bg-graph opacity-60 mask-fade-radial" />
      <div className="section-container grid items-center gap-16 lg:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col items-center lg:items-start">
          <Bone className="h-3 w-72 max-w-full" />
          <Bone className="mt-8 h-16 w-full max-w-[30rem] md:h-20" />
          <Bone className="mt-6 h-[clamp(3rem,2rem+5vw,6rem)] w-full max-w-[36rem]" />
          <Bone className="mt-3 h-[clamp(3rem,2rem+5vw,6rem)] w-4/5 max-w-[30rem]" />
          <Bone className="mt-9 h-10 w-64" />
          <div className="mt-8 w-full max-w-xl space-y-3">
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-5/6" />
            <Bone className="mx-auto h-4 w-1/2 lg:mx-0" />
          </div>
          <div className="mt-9 flex gap-3">
            <Bone className="h-11 w-36 rounded-full" />
            <Bone className="h-11 w-36 rounded-full" />
          </div>
        </div>
        <div className="relative mx-auto grid w-full max-w-sm place-items-center pt-6">
          <div className={cn("absolute inset-0 rotate-[-7deg] bg-paper p-3", paperShadow)} />
          <div className={cn("relative w-full rotate-[4deg] bg-paper p-3 pb-12", paperShadow)}>
            <span aria-hidden className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-3deg]" />
            <Bone className="aspect-[4/5] w-full rounded-none" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Sections ---------- */

/** A section heading: the mono label, the title and the pencilled subtitle. */
export function SectionHeadSkeleton({ center }: { center?: boolean }) {
  return (
    <div className={cn("mb-12 flex max-w-2xl flex-col md:mb-16", center && "mx-auto items-center")}>
      <Bone className="h-3 w-28" />
      <Bone className="mt-4 h-[clamp(2rem,1.5rem+2vw,3.25rem)] w-80 max-w-full" />
      <Bone className="mt-4 h-5 w-64 max-w-full" />
    </div>
  );
}

/** A section of the page with its heading and whatever goes under it. */
export function SectionSkeleton({ center, className, children }: { center?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("py-16 md:py-24", className)}>
      <div className="section-container">
        <SectionHeadSkeleton center={center} />
        {children}
      </div>
    </section>
  );
}

/** Cards with a picture on top: films, blog posts, papers. */
export function CardGridSkeleton({ count = 3, media = "aspect-video", className = "md:grid-cols-2 lg:grid-cols-3" }: { count?: number; media?: string; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-7", className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn("bg-paper p-3 pb-5", paperShadow)} style={{ rotate: `${TILTS[i % TILTS.length] / 2}deg` }}>
          <Bone className={cn("w-full rounded-sm", media)} />
          <Bone className="mt-5 h-5 w-3/4" />
          <Bone className="mt-3 h-3 w-1/2" />
          <div className="mt-4 flex gap-2">
            <Bone className="h-5 w-16 rounded-sm" />
            <Bone className="h-5 w-12 rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Prints taped to the wall: design, 3D and calligraphy work. */
export function PrintsSkeleton({ count = 6 }: { count?: number }) {
  const shapes = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[4/3]", "aspect-[4/5]", "aspect-square"];
  return (
    <div className="columns-1 gap-8 sm:columns-2 lg:columns-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn("relative mb-10 break-inside-avoid bg-paper p-3 pb-4", paperShadow)} style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}>
          <span aria-hidden className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]" />
          <Bone className={cn("w-full rounded-none", shapes[i % shapes.length])} />
          <Bone className="mt-3 h-5 w-2/3" />
        </div>
      ))}
    </div>
  );
}

/** Wide cards side by side: courses and talks. */
export function WideCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn("flex gap-5 rounded-md bg-paper p-5", paperShadow)}>
          <Bone className="aspect-square w-24 shrink-0 rounded-sm md:w-28" />
          <div className="min-w-0 flex-1 space-y-3">
            <Bone className="h-3 w-24" />
            <Bone className="h-5 w-11/12" />
            <Bone className="h-3 w-full" />
            <Bone className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** The row of tabs on Visual Narrative. */
export function TabsSkeleton() {
  return (
    <div className="section-container">
      <div className="flex w-fit max-w-full gap-2 overflow-hidden rounded-full border border-ink/10 bg-paper/70 p-1.5">
        {["w-32", "w-36", "w-32", "w-28"].map((w, i) => (
          <Bone key={i} className={cn("h-9 shrink-0 rounded-full", w)} />
        ))}
      </div>
    </div>
  );
}

/** Paragraphs of text on a sheet of paper. */
export function TextLinesSkeleton({ paragraphs = 3 }: { paragraphs?: number }) {
  const ends = ["w-3/5", "w-2/5", "w-4/5", "w-1/2"];
  return (
    <div className="space-y-7">
      {Array.from({ length: paragraphs }, (_, p) => (
        <div key={p} className="space-y-3">
          <Bone className="h-3.5 w-full" />
          <Bone className="h-3.5 w-full" />
          <Bone className="h-3.5 w-11/12" />
          <Bone className={cn("h-3.5", ends[p % ends.length])} />
        </div>
      ))}
    </div>
  );
}

/* ---------- Single items ---------- */

/**
 * The page of one item (film, project, paper, talk, course): the file path,
 * the title, the facts and the item on a taped sheet. Mirrors DetailPage.
 */
export function DetailSkeleton({ media = true }: { media?: boolean }) {
  return (
    <div className="relative flex-1 pt-24">
      <div aria-hidden className="bg-graph mask-fade-b absolute inset-x-0 top-0 h-[28rem] opacity-60" />
      <div className="relative py-10 md:py-14">
        <div className="section-container max-w-4xl">
          <Bone className="mb-8 h-3 w-72 max-w-full" />
          <Bone className="mb-5 h-3 w-28" />
          <Bone className="h-[clamp(2.1rem,1.5rem+2.6vw,3.6rem)] w-4/5" />
          <Bone className="mt-6 h-5 w-1/2" />
          <div className="mt-6 mb-12 flex gap-2.5">
            <Bone className="h-7 w-20 rounded-sm" />
            <Bone className="h-7 w-16 rounded-sm" />
            <Bone className="h-7 w-24 rounded-sm" />
          </div>
          <div className="relative bg-paper px-6 py-9 shadow-[0_24px_50px_var(--shadow-color)] md:px-12 md:py-12">
            <span className="tape -top-3 left-10 rotate-[-5deg]" aria-hidden />
            <span className="tape -top-3 right-10 rotate-[6deg]" aria-hidden />
            {media && <Bone className="mb-10 aspect-video w-full rounded-md" />}
            <TextLinesSkeleton paragraphs={media ? 2 : 3} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** A long page of the site's own (from WordPress or written in the admin). */
export function ArticleSkeleton() {
  return (
    <div className="relative flex-1 pt-24">
      <div aria-hidden className="bg-graph mask-fade-b absolute inset-x-0 top-0 h-[26rem] opacity-60" />
      <div className="relative py-12 md:py-16">
        <div className="section-container max-w-3xl">
          <Bone className="mb-12 h-[clamp(2.5rem,1.6rem+4vw,5rem)] w-4/5" />
          <div className="relative bg-paper px-6 py-9 shadow-[0_24px_50px_var(--shadow-color)] md:px-12 md:py-12">
            <span className="tape -top-3 left-10 rotate-[-5deg]" aria-hidden />
            <TextLinesSkeleton paragraphs={4} />
          </div>
        </div>
      </div>
    </div>
  );
}
