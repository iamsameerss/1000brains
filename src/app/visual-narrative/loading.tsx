import SiteLoading from "@/components/skeletons/SiteLoading";
import { CardGridSkeleton, HeroSkeleton, TabsSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading Visual Narrative…">
      <div className="pt-24">
        <HeroSkeleton art="strip" />
        <TabsSkeleton />
        <section className="py-14 md:py-20">
          <div className="section-container">
            <CardGridSkeleton count={6} />
          </div>
        </section>
      </div>
    </SiteLoading>
  );
}
