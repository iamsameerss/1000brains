import SiteLoading from "@/components/skeletons/SiteLoading";
import { CardGridSkeleton, HeroSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading the blog…">
      <div className="pt-24">
        <HeroSkeleton art="journal" />
        <section className="pb-24">
          <div className="section-container">
            <CardGridSkeleton count={6} media="aspect-[4/3]" />
          </div>
        </section>
      </div>
    </SiteLoading>
  );
}
