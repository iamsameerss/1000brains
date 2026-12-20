// Loading placeholders for the admin. Each one has the shape of the screen
// it stands in for, so nothing jumps when the real content arrives.
import { cn } from "@/lib/utils";
import { Bone, Loading } from "@/components/ui/skeleton";

export { Bone, Loading };

// Varied widths read as text instead of a grid of identical bars.
const TITLE_W = ["w-3/5", "w-2/5", "w-1/2", "w-[45%]", "w-[55%]", "w-1/3", "w-[48%]", "w-[38%]"];
const SUB_W = ["w-2/5", "w-1/3", "w-[30%]", "w-1/4", "w-[36%]", "w-[28%]", "w-1/3", "w-[22%]"];

const paperList = "overflow-hidden rounded-xl border border-ink/10 bg-paper shadow-[0_8px_24px_var(--shadow-color)]";

/** The heading block at the top of a screen. */
export function HeaderSkeleton({ action = true }: { action?: boolean }) {
  return (
    <div className="mb-8 flex flex-col gap-5 border-b border-dashed border-ink/15 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="w-full max-w-2xl space-y-3">
        <Bone className="h-3 w-24" />
        <Bone className="h-9 w-56" />
        <Bone className="h-3.5 w-full max-w-xl" />
        <Bone className="h-3.5 w-3/4 max-w-md" />
      </div>
      {action && <Bone className="h-11 w-36 shrink-0 rounded-full" />}
    </div>
  );
}

/** Search box, filter and the All / Live / Drafts switch. */
export function ToolbarSkeleton({ filter = true, status = true }: { filter?: boolean; status?: boolean }) {
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
      <Bone className="h-10 flex-1 rounded-lg" />
      {filter && <Bone className="h-10 w-full rounded-lg md:w-36" />}
      {status && <Bone className="h-10 w-full rounded-lg md:w-48" />}
    </div>
  );
}

/** The rows of a list screen (films, talks, papers…). */
export function ListRowsSkeleton({ rows = 6, thumb = "size-12 sm:size-14", meta = true, stamp = true, actions = 3 }: { rows?: number; thumb?: string; meta?: boolean; stamp?: boolean; actions?: number }) {
  return (
    <ul className={paperList}>
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex flex-wrap items-center gap-x-4 border-b border-dashed border-ink/10 py-3 pr-4 pl-4 last:border-b-0 sm:flex-nowrap md:pl-5" style={{ opacity: 1 - i * 0.08 }}>
          <div className="flex min-w-0 basis-full items-center gap-3 sm:basis-auto sm:flex-1 sm:gap-4">
            <Bone className={cn("shrink-0 rounded-md", thumb)} />
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className={cn("h-4", TITLE_W[i % TITLE_W.length])} />
              <Bone className={cn("h-3", SUB_W[i % SUB_W.length])} />
              {meta && (
                <div className="flex gap-1.5 pt-0.5">
                  <Bone className="h-4 w-16 rounded-sm" />
                  <Bone className="h-4 w-10 rounded-sm" />
                </div>
              )}
            </div>
          </div>
          <div className="mt-2.5 flex w-full items-center gap-2 pl-[4.25rem] sm:mt-0 sm:w-auto sm:pl-0">
            {stamp && <Bone className="h-6 w-12 rounded-sm" />}
            <div className="ml-auto flex gap-1">
              {Array.from({ length: actions }, (_, j) => (
                <Bone key={j} className="size-8 rounded-md" />
              ))}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A whole list screen: toolbar and rows. */
export function ListSkeleton({ rows, filter, status, thumb, meta, stamp }: { rows?: number; filter?: boolean; status?: boolean; thumb?: string; meta?: boolean; stamp?: boolean }) {
  return (
    <Loading>
      <ToolbarSkeleton filter={filter} status={status} />
      <ListRowsSkeleton rows={rows} thumb={thumb} meta={meta} stamp={stamp} />
    </Loading>
  );
}

/** Letters on the Messages screen. */
export function LettersSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <Loading label="Loading messages…">
      <ul className="space-y-4">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="relative rounded-lg border border-ink/10 bg-paper py-5 pr-5 pl-8 shadow-[0_6px_20px_var(--shadow-color)]" style={{ opacity: 1 - i * 0.15 }}>
            <span aria-hidden className="absolute inset-y-0 left-4 w-[1.5px] bg-ink/10" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 space-y-2">
                <Bone className={cn("h-5", ["w-40", "w-32", "w-48"][i % 3])} />
                <Bone className="h-3 w-56 max-w-full" />
              </div>
              <div className="flex gap-1">
                <Bone className="h-8 w-20 rounded-full" />
                <Bone className="size-8 rounded-md" />
                <Bone className="size-8 rounded-md" />
              </div>
            </div>
            <div className="mt-4 space-y-2.5">
              <Bone className="h-3 w-full" />
              <Bone className="h-3 w-11/12" />
              <Bone className={cn("h-3", ["w-2/3", "w-1/2", "w-3/5"][i % 3])} />
            </div>
          </li>
        ))}
      </ul>
    </Loading>
  );
}

/** One field: its label and its box. */
export function FieldSkeleton({ tall = false, label = "w-24" }: { tall?: boolean; label?: string }) {
  return (
    <div className="space-y-2">
      <Bone className={cn("h-3.5", label)} />
      <Bone className={cn("w-full rounded-lg", tall ? "h-40" : "h-10")} />
    </div>
  );
}

/** A paper panel of fields, like a section of a form. */
export function PanelSkeleton({ fields = 4, tall = false, tape = false, items = 0 }: { fields?: number; tall?: boolean; tape?: boolean; items?: number }) {
  return (
    <section className="relative rounded-xl border border-ink/10 bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_var(--shadow-color)] md:p-7">
      {tape && <span aria-hidden className="tape -top-3 left-8 w-20 rotate-[-4deg]" />}
      <div className="mb-6 space-y-2.5">
        <Bone className="h-6 w-44" />
        <Bone className="h-3.5 w-full max-w-md" />
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {Array.from({ length: fields }, (_, i) => (
          <FieldSkeleton key={i} label={["w-24", "w-32", "w-20", "w-28"][i % 4]} />
        ))}
        {tall && (
          <div className="md:col-span-2">
            <FieldSkeleton tall label="w-20" />
          </div>
        )}
      </div>
      {items > 0 && (
        <div className="mt-7 space-y-4 border-t border-dashed border-ink/15 pt-6">
          <Bone className="h-3 w-20" />
          {Array.from({ length: items }, (_, i) => (
            <div key={i} className="space-y-4 rounded-lg border border-ink/10 bg-surface p-4">
              <Bone className="h-4 w-32" />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FieldSkeleton label="w-16" />
                <FieldSkeleton label="w-24" />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** Profile & settings. */
export function SettingsSkeleton() {
  return (
    <Loading label="Loading settings…" className="space-y-8">
      <PanelSkeleton fields={2} tall tape />
      <PanelSkeleton fields={2} />
      <PanelSkeleton fields={4} />
    </Loading>
  );
}

/** The parts of one page on the Page text screen. */
export function BlocksSkeleton() {
  return (
    <Loading label="Loading the page's text…" className="space-y-8">
      <PanelSkeleton fields={3} />
      <PanelSkeleton fields={3} items={2} />
    </Loading>
  );
}

/** Pages listed on the WordPress import. */
export function ImportRowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Loading label="Asking WordPress for its pages…">
      <div className="overflow-hidden rounded-lg border border-ink/10 bg-surface">
        <div className="flex items-center gap-3 bg-ink/[0.04] px-4 py-3">
          <Bone className="size-4 rounded-sm" />
          <Bone className="h-3 w-52" />
        </div>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 border-t border-ink/10 px-4 py-3.5" style={{ opacity: 1 - i * 0.1 }}>
            <Bone className="size-4 rounded-sm" />
            <Bone className={cn("h-3.5", TITLE_W[i % TITLE_W.length])} />
            <Bone className="ml-auto h-3 w-16" />
            <Bone className="size-3.5 rounded-sm" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** The whole admin while the sign-in is checked: sidebar, top bar and a list. */
export function ShellSkeleton() {
  return (
    <Loading label="Opening the studio…" className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-ink/10 bg-paper lg:flex">
        <div className="flex items-center gap-3 border-b border-dashed border-ink/15 px-6 py-4">
          <Bone className="size-10 rounded-full" />
          <div className="space-y-2">
            <Bone className="h-4 w-28" />
            <Bone className="h-2.5 w-20" />
          </div>
        </div>
        <div className="flex-1 space-y-6 px-6 py-5">
          {[2, 2, 4, 4, 2].map((n, g) => (
            <div key={g} className="space-y-3">
              <Bone className="h-2.5 w-20" />
              {Array.from({ length: n }, (_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Bone className="size-4 rounded-sm" />
                  <Bone className={cn("h-3", ["w-24", "w-20", "w-28", "w-16"][(g + i) % 4])} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </aside>
      <div className="lg:pl-72">
        <div className="flex h-16 items-center gap-3 border-b border-ink/10 px-4 md:px-8">
          <Bone className="h-3.5 w-40" />
          <Bone className="ml-auto hidden h-8 w-24 rounded-full sm:block" />
          <Bone className="size-8 rounded-full" />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">
          <HeaderSkeleton />
          <ToolbarSkeleton />
          <ListRowsSkeleton rows={5} />
        </div>
      </div>
    </Loading>
  );
}
