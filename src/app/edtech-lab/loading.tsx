import SiteLoading from "@/components/skeletons/SiteLoading";
import { CardGridSkeleton, HeroSkeleton, SectionSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading EdTech Lab…">
      <div className="pt-24">
        <HeroSkeleton art="board" />
        <SectionSkeleton className="bg-surface-alt">
          <CardGridSkeleton count={3} media="aspect-[3/2]" />
        </SectionSkeleton>
      </div>
    </SiteLoading>
  );
}
