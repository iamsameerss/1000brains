// An admin address that doesn't exist: shown inside the admin, with the way
// back to the dashboard.
import Link from "next/link";
import { Compass, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyNote } from "@/components/admin/kit/layout";

export default function AdminNotFound() {
  return (
    <div className="py-10">
      <EmptyNote
        icon={<Compass className="size-5" />}
        title="This admin page doesn't exist"
        action={
          <Button asChild>
            <Link href="/admin">
              <LayoutDashboard />
              Go to the dashboard
            </Link>
          </Button>
        }
      >
        The link may be old, or the address has a typo. Everything you can edit is in the admin menu.
      </EmptyNote>
    </div>
  );
}
