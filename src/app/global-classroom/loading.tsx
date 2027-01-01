import SiteLoading from "@/components/skeletons/SiteLoading";
import { HeroSkeleton, SectionSkeleton, WideCardsSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading Teach…">
      <div className="pt-24">
        <HeroSkeleton art="board" />
        <SectionSkeleton>
          <WideCardsSkeleton />
        </SectionSkeleton>
      </div>
    </SiteLoading>
  );
}
