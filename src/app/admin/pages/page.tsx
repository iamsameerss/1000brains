"use client";

// Extra pages: long pages of his own (Publications, Awards...) at /pages/<address>.
// They need a full-width writing area, so the editor takes the whole screen
// instead of the side panel the other lists use.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Files, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import RichTextArea from "@/components/admin/RichTextArea";
import { useAdminStats } from "@/components/admin/AdminShell";
import { Field, Switch, TextArea, inputBase } from "@/components/admin/kit/fields";
import { useUnsavedWarning } from "@/components/admin/kit/hooks";
import { Notice, StatusStamp, useConfirm, useToast } from "@/components/admin/kit/feedback";
import { ListSkeleton } from "@/components/admin/kit/skeletons";
import { AdminPageHeader, EmptyNote, Panel } from "@/components/admin/kit/layout";
import { slugify } from "@/lib/pages";
import { cn } from "@/lib/utils";

interface PageSummary {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  published: boolean;
  updatedAt?: string;
  source?: { wpId?: number; link?: string };
}

interface PageForm {
  _id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  published: boolean;
  source?: { link?: string };
}

const EMPTY: PageForm = { title: "", slug: "", excerpt: "", content: "", published: true };

export default function AdminPagesPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useAdminStats();
  const [items, setItems] = useState<PageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<PageForm | null>(null);
  const [initial, setInitial] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);
  const [error, setError] = useState("");

  function open(next: PageForm, touched: boolean) {
    setError("");
    setSlugTouched(touched);
    setForm(next);
    setInitial(JSON.stringify(next));
  }

  const load = () =>
    fetch("/api/pages")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: PageSummary[]) => {
        setItems(data);
        if (new URLSearchParams(window.location.search).get("new") === "1") {
          window.history.replaceState(null, "", window.location.pathname);
          open({ ...EMPTY }, false);
        }
      })
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    // Loaded once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startEdit(id: string) {
    setOpening(id);
    const res = await fetch(`/api/pages/${id}`);
    setOpening(null);
    if (!res.ok) {
      toast("Could not open that page.", "error");
      return;
    }
    const page = await res.json();
    open(
      { _id: page._id, title: page.title, slug: page.slug, excerpt: page.excerpt || "", content: page.content || "", published: page.published !== false, source: page.source },
      true,
    );
  }

  const dirty = !!form && JSON.stringify(form) !== initial;
  useUnsavedWarning(dirty);

  async function close() {
    if (dirty && !(await confirm({ title: "Leave without saving?", body: "Your changes to this page have not been saved.", confirmLabel: "Leave", danger: true }))) return;
    setForm(null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      const { _id, title, slug, excerpt, content, published } = form;
      const res = await fetch(_id ? `/api/pages/${_id}` : "/api/pages", {
        method: _id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, slug, excerpt, content, published }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || "Could not save the page.");
        return;
      }
      setForm(null);
      toast(published ? `Saved. The page is live at /pages/${slug}.` : "Saved as a draft. It is not on the site yet.");
      refresh();
      load();
    } catch {
      setError("Could not save. Check your internet connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(page: PageSummary) {
    const ok = await confirm({
      title: `Delete “${page.title}”?`,
      body: "The page and its address will be gone. Any menu link to it will stop working. To only hide it, switch it to Draft instead.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    const res = await fetch(`/api/pages/${page._id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((p) => p._id !== page._id));
      refresh();
      toast(`Deleted “${page.title}”.`);
    } else toast("Could not delete the page.", "error");
  }

  // ---------- Editor ----------
  if (form) {
    return (
      <form onSubmit={save}>
        <div className="sticky top-16 z-20 -mx-4 mb-6 flex flex-wrap items-center gap-3 border-b border-dashed border-ink/15 bg-background/90 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
          <Button type="button" variant="ghost" onClick={close}>
            <ArrowLeft />
            All pages
          </Button>
          <p className="mr-auto text-xs text-muted">{dirty ? "You have unsaved changes." : "No changes yet."}</p>
          {form._id && form.published && (
            <Button asChild variant="outline">
              <Link href={`/pages/${form.slug}`} target="_blank">
                <ExternalLink />
                View page
              </Link>
            </Button>
          )}
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="animate-spin" />}
            {saving ? "Saving…" : form._id ? "Save changes" : "Create page"}
          </Button>
        </div>

        {error && (
          <Notice tone="error" className="mb-6">
            {error}
          </Notice>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0 space-y-6">
            <Panel tape>
              <label htmlFor="page-title" className="sr-only">
                Page title
              </label>
              <input
                id="page-title"
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm({ ...form, title, slug: slugTouched ? form.slug : slugify(title) });
                }}
                placeholder="Page title"
                className="w-full bg-transparent font-heading text-3xl font-bold text-heading outline-none placeholder:text-muted/40 md:text-4xl"
              />
              {form.source?.link && (
                <p className="mt-3 text-xs text-muted">
                  Imported from{" "}
                  <a href={form.source.link} target="_blank" rel="noopener noreferrer" className="underline">
                    WordPress
                  </a>
                  . Check the layout before making it live.
                </p>
              )}
            </Panel>
            <RichTextArea
              id="page-content"
              label="Content"
              hint="Headings, pictures, tables and YouTube videos all work. Use the toolbar above the writing area."
              value={form.content}
              onChange={(content) => setForm({ ...form, content })}
              placeholder="Write the page…"
              rows={20}
            />
          </div>

          <aside className="space-y-6">
            <Panel title="Settings">
              <div className="space-y-5">
                <Switch
                  checked={form.published}
                  onChange={(published) => setForm({ ...form, published })}
                  label={form.published ? "Live" : "Draft"}
                  description={form.published ? "Anyone with the address can see it." : "Hidden until you switch it on."}
                />
                <Field label="Web address" required hint="Made from the title. Lowercase letters, numbers and dashes only.">
                  <div className="flex items-center rounded-lg border border-border bg-surface focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
                    <span className="pl-3 font-mono text-xs text-muted">/pages/</span>
                    <input
                      required
                      aria-label="Web address"
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm({ ...form, slug: e.target.value });
                      }}
                      onBlur={() => setForm({ ...form, slug: slugify(form.slug) })}
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      title="Lowercase letters, numbers and dashes"
                      className={cn(inputBase, "h-10 border-0 bg-transparent pl-1 font-mono text-xs shadow-none focus:ring-0")}
                    />
                  </div>
                </Field>
                <Field label="Summary" hint="One or two sentences for Google and for previews when the link is shared.">
                  <TextArea value={form.excerpt} onChange={(excerpt) => setForm({ ...form, excerpt })} maxLength={500} rows={3} />
                </Field>
              </div>
            </Panel>
            <Notice>
              To put this page in the site menu, add a link to <span className="font-mono text-xs">/pages/{form.slug || "…"}</span> under{" "}
              <Link href="/admin/navigation" className="underline">
                Menu
              </Link>
              .
            </Notice>
          </aside>
        </div>
      </form>
    );
  }

  // ---------- List ----------
  const q = search.toLowerCase();
  const visible = items.filter((p) => p.title.toLowerCase().includes(q) || p.slug.includes(q));

  return (
    <div>
      <AdminPageHeader
        group="Site pages"
        title="Extra pages"
        description="Long pages of your own, such as Publications, Awards or Students. Each has its own web address. Pages imported from WordPress land here as drafts."
        actions={
          <Button size="lg" onClick={() => open({ ...EMPTY }, false)}>
            <Plus />
            New page
          </Button>
        }
      />

      {items.length > 0 && (
        <label className="relative mb-5 block">
          <span className="sr-only">Search</span>
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            placeholder="Search pages…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </label>
      )}

      {loading ? (
        <ListSkeleton filter={false} status={false} thumb="size-11" meta={false} />
      ) : items.length === 0 ? (
        <EmptyNote
          icon={<Files className="size-5" />}
          title="No extra pages yet"
          action={
            <Button onClick={() => open({ ...EMPTY }, false)}>
              <Plus />
              Write the first page
            </Button>
          }
        >
          Write one here, or bring pages over from the WordPress blog under{" "}
          <Link href="/admin/import" className="underline">
            Import
          </Link>
          .
        </EmptyNote>
      ) : visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ink/20 px-6 py-10 text-center text-sm text-muted">Nothing matches that search.</p>
      ) : (
        <ul className="overflow-hidden rounded-xl border border-ink/10 bg-paper shadow-[0_8px_24px_var(--shadow-color)]">
          {visible.map((page) => (
            <li key={page._id} className="group flex flex-wrap items-center gap-x-2 border-b border-dashed border-ink/10 pr-3 last:border-b-0 hover:bg-ink/[0.03] sm:flex-nowrap">
              <button type="button" onClick={() => startEdit(page._id)} className="flex min-w-0 basis-full items-center gap-3 py-3 pl-4 text-left sm:basis-auto sm:flex-1 sm:gap-4 sm:py-3.5 sm:pl-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-md border border-ink/10 bg-surface-alt text-muted">
                  {opening === page._id ? <Loader2 className="size-4 animate-spin" /> : <Files className="size-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium group-hover:text-accent sm:line-clamp-none sm:block sm:truncate">{page.title}</span>
                  <span className="mt-0.5 block truncate font-mono text-xs text-muted">
                    /pages/{page.slug}
                    {page.source?.wpId ? " · from WordPress" : ""}
                  </span>
                </span>
              </button>
              {/* On phones the stamp and buttons sit on their own line, under the text. */}
              <div className="flex w-full items-center gap-2 pb-2.5 pl-[4.25rem] sm:w-auto sm:pb-0 sm:pl-0">
                <StatusStamp published={page.published} />
                <div className="ml-auto flex items-center">
                  <Button variant="ghost" size="icon-sm" aria-label={`Edit ${page.title}`} title="Edit" onClick={() => startEdit(page._id)}>
                    <Pencil />
                  </Button>
                  {page.published && (
                    <Button asChild variant="ghost" size="icon-sm" title="View on the site">
                      <Link href={`/pages/${page.slug}`} target="_blank" aria-label={`View ${page.title} on the site`}>
                        <ExternalLink />
                      </Link>
                    </Button>
                  )}
                  <Button variant="ghost" size="icon-sm" aria-label={`Delete ${page.title}`} title="Delete" onClick={() => remove(page)} className="hover:bg-red-500/10 hover:text-red-600">
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
