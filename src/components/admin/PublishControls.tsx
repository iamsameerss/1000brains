"use client";

import { Switch } from "@/components/admin/kit/fields";
import { StatusStamp } from "@/components/admin/kit/feedback";

/** "Live / Draft" switch for an admin edit form. */
export function PublishToggle({ checked, onChange }: { checked: boolean; onChange: (published: boolean) => void }) {
  return (
    <Switch
      checked={checked}
      onChange={onChange}
      label={checked ? "Live: visible on the site" : "Draft: hidden from the site"}
      description={checked ? "Switch off to hide it while you work on it." : "Switch on when it is ready to be seen."}
    />
  );
}

/** "Draft" stamp shown next to unpublished items in admin lists. */
export function DraftBadge({ published }: { published?: boolean }) {
  if (published !== false) return null;
  return <StatusStamp published={false} className="ml-2 align-middle" />;
}
