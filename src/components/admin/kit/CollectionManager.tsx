"use client";

// One screen for a list of things on the site (films, courses, talks...):
// search and filter the list, open an item in a side panel to edit it, add a
// new one, publish or keep it as a draft, reorder, delete. Each screen only
// describes its own fields and how a row looks; the rest is shared here so
// every list in the admin works the same way.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, ImageOff, Loader2, Pencil, Plus, Search, Trash2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useAdminStats } from "@/components/admin/AdminShell";
import { ListSkeleton } from "@/components/admin/kit/skeletons";
import { Notice, StatusStamp, useConfirm, useToast } from "@/components/admin/kit/feedback";
import { AdminPageHeader, EmptyNote } from "@/components/admin/kit/layout";
import { Switch } from "@/components/admin/kit/fields";
import { useUnsavedWarning } from "@/components/admin/kit/hooks";

export interface BaseItem {
  _id: string;
  published?: boolean;
  order?: number;
}

export interface ListRow {
  title: string;
  subtitle?: string;
  /** Picture shown at the start of the row. */
  image?: string;
  /** Drawn at the start of the row when there is no picture, e.g. a trait's icon. */
  glyph?: React.ReactNode;
  /** Small facts after the title: year, platform, category... */
  meta?: (string | undefined | null | false)[];
}

export interface CollectionConfig<I extends BaseItem, F> {
  /** API base, e.g. /api/films (list and create) and /api/films/:id. */
  api: string;
  /** One item, lower case: "film". */
  noun: string;
  icon: LucideIcon;
  group: string;
  title: string;
  description: React.ReactNode;
  siteLink?: { label: string; href: string };
  /** The item's own page on the site, if it has one. */
  itemLink?: (item: I) => string | undefined;
  /** Whether items can be drafts. Default true. */
  publishable?: boolean;
  /** Items keep a manual order ("order" field) changed with up/down arrows. */
  reorder?: boolean;
  /** Where a new item goes in the list. Default "start". */
  addTo?: "start" | "end";
  emptyHint: React.ReactNode;
  blank: (items: I[]) => F;
  toForm: (item: I) => F;
  toPayload: (form: F, item?: I) => Record<string, unknown>;
  /** Checks the browser cannot do itself (e.g. rich text left empty); returns what to fix. */
  validate?: (form: F) => string | null;
  /** Text the search box looks in. */
  search: (item: I) => string;
  row: (item: I) => ListRow;
  /** Extra filters, e.g. by category. */
  filters?: { label: string; options: { value: string; label: string }[]; test: (item: I, value: string) => boolean };
  /** The editing form. */
  form: (props: { form: F; set: (patch: Partial<F>) => void; item?: I }) => React.ReactNode;
  /** Tips shown at the top of the editor. */
  editorTip?: React.ReactNode;
}

type Editing<I> = { item?: I; initial: string } | null;

const isLive = (form: object) => (form as { published?: boolean }).published !== false;

export function CollectionManager<I extends BaseItem, F extends object>({ config }: { config: CollectionConfig<I, F> }) {
  const c = config;
  const publishable = c.publishable !== false;
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useAdminStats();

  const [items, setItems] = useState<I[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "live" | "draft">("all");
  const [extra, setExtra] = useState("");

  const [editing, setEditing] = useState<Editing<I>>(null);
  const [form, setForm] = useState<F | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  function openNew(list: I[]) {
    const blank = c.blank(list);
    setForm(blank);
    setEditing({ initial: JSON.stringify(blank) });
    setSaveError("");
  }

  function openEdit(item: I) {
    const f = c.toForm(item);
    setForm(f);
    setEditing({ item, initial: JSON.stringify(f) });
    setSaveError("");
  }

  useEffect(() => {
    let cancelled = false;
    fetch(c.api)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: I[]) => {
        if (cancelled) return;
        setItems(data);
        // "Add new" shortcuts from the dashboard link here with ?new=1.
        const params = new URLSearchParams(window.location.search);
        if (params.get("new") === "1") {
          window.history.replaceState(null, "", window.location.pathname);
          openNew(data);
        }
      })
      .catch(() => !cancelled && setLoadError(`Could not load the ${c.noun}s. Check the connection and reload the page.`))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // Loaded once per screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.api]);

  const dirty = !!editing && !!form && JSON.stringify(form) !== editing.initial;
  useUnsavedWarning(dirty);

  async function requestClose() {
    if (dirty && !(await confirm({ title: "Discard your changes?", body: "What you changed in this form has not been saved.", confirmLabel: "Discard", danger: true }))) return;
    setEditing(null);
    setForm(null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const problem = c.validate?.(form);
    if (problem) {
      setSaveError(problem);
      return;
    }
    setSaving(true);
    setSaveError("");
    const item = editing?.item;
    try {
      const res = await fetch(item ? `${c.api}/${item._id}` : c.api, {
        method: item ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(c.toPayload(form, item)),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSaveError(data?.error || "Could not save. Check the fields marked * and try again.");
        return;
      }
      setItems((prev) => (item ? prev.map((i) => (i._id === item._id ? data : i)) : c.addTo === "end" ? [...prev, data] : [data, ...prev]));
      setEditing(null);
      setForm(null);
      refresh();
      const live = !publishable || (data as I).published !== false;
      toast(item ? `Saved.${live ? "" : " It is still a draft."}` : live ? `New ${c.noun} added. It is live on the site.` : `New ${c.noun} saved as a draft. It is not on the site yet.`);
    } catch {
      setSaveError("Could not save. Check your internet connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: I) {
    const ok = await confirm({
      title: `Delete “${c.row(item).title}”?`,
      body: `It will be removed from the site and from the admin. This cannot be undone.${publishable ? " To only hide it, edit it and switch it to Draft instead." : ""}`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    setBusyId(item._id);
    try {
      const res = await fetch(`${c.api}/${item._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((i) => i._id !== item._id));
      refresh();
      toast(`Deleted “${c.row(item).title}”.`);
    } catch {
      toast("Could not delete. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  const ordered = useMemo(() => (c.reorder ? [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) : items), [items, c.reorder]);

  async function move(index: number, to: number) {
    const next = [...ordered];
    const [moved] = next.splice(index, 1);
    next.splice(to, 0, moved);
    const renumbered = next.map((item, i) => ({ ...item, order: i }));
    const before = new Map(ordered.map((item) => [item._id, item.order]));
    const changed = renumbered.filter((item) => item.order !== before.get(item._id));
    setItems(renumbered);
    setBusyId(moved._id);
    try {
      const results = await Promise.all(
        changed.map((item) =>
          fetch(`${c.api}/${item._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order: item.order }) }),
        ),
      );
      if (results.some((r) => !r.ok)) throw new Error();
    } catch {
      toast("Could not save the new order. Reload the page and try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  const q = query.trim().toLowerCase();
  const visible = ordered.filter(
    (item) =>
      (!q || c.search(item).toLowerCase().includes(q)) &&
      (status === "all" || (status === "live") === (item.published !== false)) &&
      (!extra || !c.filters || c.filters.test(item, extra)),
  );
  const filtering = !!q || status !== "all" || !!extra;
  const drafts = items.filter((i) => i.published === false).length;
  const Icon = c.icon;

  return (
    <div>
      <AdminPageHeader
        group={c.group}
        title={c.title}
        description={c.description}
        siteLink={c.siteLink}
        actions={
          <Button size="lg" onClick={() => openNew(items)} disabled={loading}>
            <Plus />
            Add {c.noun}
          </Button>
        }
      />

      {/* Toolbar */}
      {items.length > 0 && (
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search</span>
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${c.noun}s…`}
              className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>
          {c.filters && (
            <select
              aria-label={c.filters.label}
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              className="h-10 cursor-pointer rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-accent"
            >
              <option value="">{c.filters.label}: all</option>
              {c.filters.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
          {publishable && (
            <div role="group" aria-label="Show" className="flex rounded-lg border border-border bg-surface p-1">
              {([
                ["all", `All ${items.length}`],
                ["live", "Live"],
                ["draft", `Drafts ${drafts}`],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={status === value}
                  onClick={() => setStatus(value)}
                  className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors", status === value ? "bg-ink text-background" : "text-muted hover:text-foreground")}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {c.reorder && items.length > 1 && (
        <p className="mb-3 text-xs text-muted">
          {filtering ? "Clear the search and filters to change the order." : "Use the arrows to change the order they appear in on the site."}
        </p>
      )}

      {loading ? (
        <ListSkeleton filter={!!c.filters} status={publishable} stamp={publishable} />
      ) : loadError ? (
        <Notice tone="error">{loadError}</Notice>
      ) : items.length === 0 ? (
        <EmptyNote
          icon={<Icon className="size-5" />}
          title={`No ${c.noun}s yet`}
          action={
            <Button onClick={() => openNew(items)}>
              <Plus />
              Add the first {c.noun}
            </Button>
          }
        >
          {c.emptyHint}
        </EmptyNote>
      ) : visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ink/20 px-6 py-10 text-center text-sm text-muted">
          Nothing matches. Try another word, or set the filters back to “all”.
        </p>
      ) : (
        <ul className="overflow-hidden rounded-xl border border-ink/10 bg-paper shadow-[0_8px_24px_var(--shadow-color)]">
          {visible.map((item, index) => {
            const row = c.row(item);
            const link = item.published !== false ? c.itemLink?.(item) : undefined;
            const meta = (row.meta ?? []).filter(Boolean) as string[];
            return (
              <li key={item._id} className={cn("group flex flex-wrap items-center gap-x-2 border-b border-dashed border-ink/10 pr-3 last:border-b-0 hover:bg-ink/[0.03] sm:flex-nowrap", busyId === item._id && "opacity-60")}>
                <button type="button" onClick={() => openEdit(item)} className="flex min-w-0 basis-full items-center gap-3 py-3 pl-4 text-left outline-none focus-visible:bg-accent/5 sm:basis-auto sm:flex-1 sm:gap-4 md:pl-5">
                  <span className="relative grid size-12 shrink-0 sm:size-14 place-items-center overflow-hidden rounded-md border border-ink/10 bg-surface-alt text-muted shadow-sm">
                    {row.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- admin preview of any URL
                      <img src={row.image} alt="" className="size-full object-cover" loading="lazy" />
                    ) : row.glyph ? (
                      <span className="text-accent">{row.glyph}</span>
                    ) : row.image === "" ? (
                      <ImageOff className="size-4 opacity-50" />
                    ) : (
                      <Icon className="size-5 opacity-60" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 font-medium text-foreground group-hover:text-accent sm:line-clamp-none sm:block sm:truncate">{row.title || "Untitled"}</span>
                    {row.subtitle && <span className="mt-0.5 block truncate text-xs text-muted">{row.subtitle}</span>}
                    {meta.length > 0 && (
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        {meta.map((m) => (
                          <span key={m} className="rounded border border-ink/10 bg-surface px-1.5 py-0.5 font-mono text-[0.65rem] text-foreground/70">
                            {m}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                </button>

                {/* On phones the stamp and buttons sit on their own line, under the text. */}
                <div className="flex w-full items-center gap-2 pb-2.5 pl-[4.75rem] sm:w-auto sm:pb-0 sm:pl-0">
                  {publishable && <StatusStamp published={item.published} />}
                  <div className="ml-auto flex items-center">
                    {c.reorder && !filtering && (
                      <>
                        <Button variant="ghost" size="icon-sm" aria-label="Move up" title="Move up" disabled={index === 0 || !!busyId} onClick={() => move(index, index - 1)}>
                          <ArrowUp />
                        </Button>
                        <Button variant="ghost" size="icon-sm" aria-label="Move down" title="Move down" disabled={index === visible.length - 1 || !!busyId} onClick={() => move(index, index + 1)}>
                          <ArrowDown />
                        </Button>
                      </>
                    )}
                    <Button variant="ghost" size="icon-sm" aria-label={`Edit ${row.title}`} title="Edit" onClick={() => openEdit(item)}>
                      <Pencil />
                    </Button>
                    {link && (
                      <Button asChild variant="ghost" size="icon-sm" title="View on the site">
                        <Link href={link} target="_blank" aria-label={`View ${row.title} on the site`}>
                          <ExternalLink />
                        </Link>
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${row.title}`}
                      title="Delete"
                      disabled={busyId === item._id}
                      onClick={() => remove(item)}
                      className="hover:bg-red-500/10 hover:text-red-600"
                    >
                      {busyId === item._id ? <Loader2 className="animate-spin" /> : <Trash2 />}
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Editor */}
      <Sheet open={!!editing} onOpenChange={(open) => !open && requestClose()}>
        <SheetContent side="right" className="w-full gap-0 bg-paper p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-2xl">
          {editing && form && (
            <form onSubmit={save} className="flex h-full min-h-0 flex-col">
              <div className="border-b border-dashed border-ink/15 px-6 py-5 pr-16">
                <p className="font-mono text-[0.62rem] tracking-[0.22em] text-accent uppercase">{editing.item ? `Editing ${c.noun}` : `New ${c.noun}`}</p>
                <SheetTitle className="mt-1 truncate text-2xl text-heading">{editing.item ? c.row(editing.item).title || "Untitled" : `Add a ${c.noun}`}</SheetTitle>
                <SheetDescription className="mt-1 text-xs">
                  Fields marked <span className="text-accent">*</span> are required. Everything else can be left empty.
                </SheetDescription>
              </div>

              <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
                {c.editorTip && <Notice>{c.editorTip}</Notice>}
                {c.form({ form, set: (patch) => setForm((prev) => (prev ? { ...prev, ...patch } : prev)), item: editing.item })}
                {publishable && (
                  <Switch
                    checked={isLive(form)}
                    onChange={(published) => setForm((prev) => (prev ? { ...prev, published } : prev))}
                    label={isLive(form) ? "Live: visible on the site" : "Draft: hidden from the site"}
                    description={isLive(form) ? "Switch off to hide it while you work on it." : "Switch on when it is ready to be seen."}
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-dashed border-ink/15 bg-paper px-6 py-4">
                {saveError ? (
                  <p role="alert" className="mr-auto text-sm text-red-600 dark:text-red-400">
                    {saveError}
                  </p>
                ) : (
                  <p className="mr-auto text-xs text-muted">{dirty ? "You have unsaved changes." : "No changes yet."}</p>
                )}
                <Button type="button" variant="outline" onClick={requestClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="animate-spin" />}
                  {saving ? "Saving…" : editing.item ? "Save changes" : `Add ${c.noun}`}
                </Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
