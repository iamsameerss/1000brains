import SiteLoading from "@/components/skeletons/SiteLoading";
import { Bone } from "@/components/ui/skeleton";
import { HeroSkeleton, SectionSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading Interdisciplinary…">
      <div className="pt-24">
        <HeroSkeleton art="record" />
        <SectionSkeleton>
          <Bone className="h-80 w-full rounded-md" />
        </SectionSkeleton>
      </div>
    </SiteLoading>
  );
}
