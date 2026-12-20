import SiteLoading from "@/components/skeletons/SiteLoading";
import { ArticleSkeleton } from "@/components/skeletons/SiteSkeletons";

export default function Loading() {
  return (
    <SiteLoading label="Loading the page…">
      <ArticleSkeleton />
    </SiteLoading>
  );
}
