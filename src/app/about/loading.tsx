import SiteLoading from "@/components/skeletons/SiteLoading";
import { HeroSkeleton, TextLinesSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading About…">
      <div className="pt-24">
        <HeroSkeleton art="polaroid" />
        <section className="py-12 md:py-20">
          <div className="section-container max-w-3xl">
            <TextLinesSkeleton paragraphs={3} />
          </div>
        </section>
      </div>
    </SiteLoading>
  );
}
