import SiteLoading from "@/components/skeletons/SiteLoading";
import { DetailSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading the paper…">
      <DetailSkeleton media={false} />
    </SiteLoading>
  );
}
