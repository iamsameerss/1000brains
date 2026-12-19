"use client";

import { cn } from "@/lib/utils";

/** "Published / Draft" switch for an admin edit form. */
export function PublishToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (published: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] cursor-pointer">
      <span>
        <span className="block text-sm font-semibold">{checked ? "Published" : "Draft"}</span>
        <span className="block text-xs text-muted">
          {checked ? "Visible on the public site." : "Hidden from the public site until published."}
        </span>
      </span>
      <span className="relative inline-flex flex-shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className={cn(
            "w-10 h-6 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40",
            checked ? "bg-accent" : "bg-[var(--border)]"
          )}
        />
        <span
          className={cn(
            "absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform",
            checked && "translate-x-4"
          )}
        />
      </span>
    </label>
  );
}

/** Small "Draft" label shown next to unpublished items in admin lists. */
export function DraftBadge({ published }: { published?: boolean }) {
  if (published !== false) return null;
  return (
    <span className="ml-2 align-middle inline-block px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[10px] font-semibold uppercase tracking-wide">
      Draft
    </span>
  );
}
