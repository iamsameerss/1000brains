import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import RichText from "@/components/ui/RichText";
import { Scribble } from "@/components/studio/Scribble";
import { getPage, getPageSlugs } from "@/lib/data";

// Re-render at most every 5 minutes; admin edits revalidate immediately.
export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPageSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug);
  if (!page) return {};
  return { title: page.title, description: page.excerpt || undefined };
}

export default async function ContentPage({ params }: Props) {
  const page = await getPage((await params).slug);
  if (!page) notFound();

  return (
    <SiteShell>
      <main className="pt-24 flex-1">
        <article className="relative py-12 md:py-16">
          <div aria-hidden className="bg-graph mask-fade-b absolute inset-x-0 top-0 h-[26rem] opacity-60" />
          <div className="section-container relative max-w-3xl">
            <h1 className="enter relative mb-12 w-fit font-heading text-display font-bold text-balance text-heading">
              {page.title}
              <Scribble shape="underline" strokeWidth={4} className="absolute -bottom-3 left-0 h-4 w-[min(100%,16rem)]" />
            </h1>
            <div className="enter relative bg-paper px-6 py-9 shadow-[0_24px_50px_var(--shadow-color)] md:px-12 md:py-12" style={{ ["--enter-delay" as string]: "120ms" }}>
              <span className="tape -top-3 left-10 rotate-[-5deg]" aria-hidden />
              <RichText html={page.content} className="leading-relaxed text-foreground/90" />
            </div>
          </div>
        </article>
      </main>
    </SiteShell>
  );
}
