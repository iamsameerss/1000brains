import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "@/components/layout/SiteShell";
import RichText from "@/components/ui/RichText";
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
        <article className="py-16 px-6">
          <div className="section-container max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-8">{page.title}</h1>
            <RichText html={page.content} className="glass-card p-6 md:p-10 font-body leading-relaxed text-foreground/90" />
          </div>
        </article>
      </main>
    </SiteShell>
  );
}
