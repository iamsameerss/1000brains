import SiteLoading from "@/components/skeletons/SiteLoading";
import { CardGridSkeleton, HomeHeroSkeleton, SectionSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading the home page…">
      <HomeHeroSkeleton />
      <SectionSkeleton center>
        <CardGridSkeleton count={3} media="aspect-[4/3]" />
      </SectionSkeleton>
    </SiteLoading>
  );
}
