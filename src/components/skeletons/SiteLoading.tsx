import SiteShell from "@/components/layout/SiteShell";
import { Loading } from "@/components/ui/skeleton";

/** A public page while it loads: the real navbar and footer around its skeleton. */
export default function SiteLoading({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <SiteShell>
      <main className="flex flex-1 flex-col">
        <Loading label={label} className="flex flex-1 flex-col">
          {children}
        </Loading>
      </main>
    </SiteShell>
  );
}
