import SiteLoading from "@/components/skeletons/SiteLoading";
import { HeroSkeleton, PrintsSkeleton, TabsSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading the work…">
      <div className="pt-24">
        <HeroSkeleton art="strip" />
        <TabsSkeleton />
        <section className="py-14 md:py-20">
          <div className="section-container">
            <PrintsSkeleton />
          </div>
        </section>
      </div>
    </SiteLoading>
  );
}
