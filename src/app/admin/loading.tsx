import { HeaderSkeleton, ListSkeleton } from "@/components/admin/kit/skeletons";

/** Shown at once while the next admin screen loads. */
export default function AdminLoading() {
  return (
    <div>
      <HeaderSkeleton />
      <ListSkeleton rows={5} />
    </div>
  );
}
