"use client";

// Page text: the headings, introductions, timelines and cards of each public
// page. Pick a page on the left; its parts are listed top to bottom in the
// order they appear on the site.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import RichTextArea from "@/components/admin/RichTextArea";
import { Field, IconPicker, TextArea, TextInput, inputBase } from "@/components/admin/kit/fields";
import { Notice, useConfirm, useToast } from "@/components/admin/kit/feedback";
import { BlocksSkeleton } from "@/components/admin/kit/skeletons";
import { useUnsavedWarning } from "@/components/admin/kit/hooks";
import { AdminPageHeader, Panel } from "@/components/admin/kit/layout";
import { cn } from "@/lib/utils";
import { PAGE_DEFS, type BlockDef, type BlockField, type BlockItem, type ItemField, type PageBlock, type PageBlocks } from "@/lib/page-content";

/** What each kind of field is, in plain words. */
const FIELD_HINTS: Partial<Record<BlockField, string>> = {
  eyebrow: "The small capital letters above the heading.",
  title: "The big heading.",
  highlight: "Words after the heading, shown in colour with a hand-drawn underline.",
  subtitle: "The line just under the heading.",
};

export default function AdminPageTextPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [pageKey, setPageKey] = useState(PAGE_DEFS[0].key);
  const [blocks, setBlocks] = useState<PageBlocks | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const pageDef = PAGE_DEFS.find((p) => p.key === pageKey)!;
  useUnsavedWarning(dirty);

  // Open the page named in ?page= (links from the dashboard).
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("page");
    if (wanted && PAGE_DEFS.some((p) => p.key === wanted)) {
      window.history.replaceState(null, "", window.location.pathname);
      queueMicrotask(() => setPageKey(wanted));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/page-content/${pageKey}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (cancelled) return;
        setBlocks(data.blocks);
        setDirty(false);
        setError("");
      })
      .catch(() => !cancelled && setError("Could not load this page's text. Check the connection and try again."));
    return () => {
      cancelled = true;
    };
  }, [pageKey]);

  async function switchPage(key: string) {
    if (key === pageKey) return;
    if (dirty && !(await confirm({ title: "Leave without saving?", body: `Your changes to ${pageDef.label} have not been saved.`, confirmLabel: "Leave", danger: true }))) return;
    setBlocks(null);
    setPageKey(key);
  }

  function updateBlock(key: string, patch: Partial<PageBlock>) {
    setBlocks((prev) => (prev ? { ...prev, [key]: { ...prev[key], ...patch } } : prev));
    setDirty(true);
  }

  async function reset(def: BlockDef) {
    if (!(await confirm({ title: `Put “${def.label}” back to its original wording?`, body: "Your wording for this part is replaced. Nothing is saved until you press Save.", confirmLabel: "Reset" }))) return;
    setBlocks((prev) => (prev ? { ...prev, [def.key]: { ...def.defaults } } : prev));
    setDirty(true);
  }

  async function save() {
    if (!blocks) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/page-content/${pageKey}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocks }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || "Could not save.");
        return;
      }
      setBlocks(data.blocks);
      setDirty(false);
      toast(`Saved. The ${pageDef.label} page shows your new text.`);
    } catch {
      setError("Could not save. Check your internet connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <AdminPageHeader
        group="Site pages"
        title="Page text"
        description="The words on each page: headings, introductions, timelines and cards. Films, papers, talks and other lists have their own screens."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[13rem_1fr]">
        {/* Pages */}
        <nav aria-label="Pages of the site" className="lg:sticky lg:top-24 lg:self-start">
          <label htmlFor="page-choice" className="mb-2 block font-mono text-[0.6rem] tracking-[0.22em] text-muted uppercase">
            Choose a page
          </label>
          {/* A dropdown on phones, a list beside the editor on large screens. */}
          <select id="page-choice" value={pageKey} onChange={(e) => switchPage(e.target.value)} className={cn(inputBase, "h-11 cursor-pointer font-medium lg:hidden")}>
            {PAGE_DEFS.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label} ({p.blocks.length} part{p.blocks.length === 1 ? "" : "s"})
              </option>
            ))}
          </select>
          <ul className="hidden flex-col gap-1 lg:flex">
            {PAGE_DEFS.map((p) => (
              <li key={p.key} className="shrink-0">
                <button
                  type="button"
                  onClick={() => switchPage(p.key)}
                  aria-current={p.key === pageKey ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm whitespace-nowrap transition-colors",
                    p.key === pageKey ? "bg-ink font-medium text-background" : "text-foreground/75 hover:bg-ink/5",
                  )}
                >
                  {p.label}
                  <span className={cn("font-mono text-[0.6rem]", p.key === pageKey ? "text-background/60" : "text-muted")}>{p.blocks.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          {/* Save bar */}
          <div className="sticky top-16 z-20 -mx-1 mb-6 flex items-center gap-2 rounded-b-xl border-b border-dashed border-ink/15 bg-background/90 px-1 py-3 backdrop-blur">
            <div className="mr-auto min-w-0">
              <p className="truncate font-heading text-lg font-semibold text-heading sm:text-xl">{pageDef.label}</p>
              <p className={cn("text-xs text-muted", !dirty && "hidden sm:block")}>{dirty ? "You have unsaved changes." : `${pageDef.blocks.length} part${pageDef.blocks.length === 1 ? "" : "s"}, top to bottom as on the site.`}</p>
            </div>
            <Button asChild variant="outline" className="shrink-0">
              <Link href={pageDef.path} target="_blank" aria-label={`View the ${pageDef.label} page`}>
                <ExternalLink />
                <span className="hidden sm:inline">View page</span>
              </Link>
            </Button>
            <Button onClick={save} disabled={saving || !blocks || !dirty} className="shrink-0">
              {saving && <Loader2 className="animate-spin" />}
              {saving ? "Saving…" : <><span className="sm:hidden">Save</span><span className="hidden sm:inline">Save changes</span></>}
            </Button>
          </div>

          {error && (
            <Notice tone="error" className="mb-6">
              {error}
            </Notice>
          )}

          {!blocks ? (
            !error && <BlocksSkeleton />
          ) : (
            <ol className="space-y-8">
              {pageDef.blocks.map((def, i) => (
                <li key={`${pageKey}-${def.key}`}>
                  <BlockEditor index={i} def={def} block={blocks[def.key] ?? {}} onChange={(patch) => updateBlock(def.key, patch)} onReset={() => reset(def)} />
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}

function BlockEditor({
  index,
  def,
  block,
  onChange,
  onReset,
}: {
  index: number;
  def: BlockDef;
  block: PageBlock;
  onChange: (patch: Partial<PageBlock>) => void;
  onReset: () => void;
}) {
  const fields = Object.entries(def.fields) as [BlockField, string][];
  const items = block.items ?? [];
  const setItems = (next: BlockItem[]) => onChange({ items: next });
  const setItem = (i: number, patch: Partial<BlockItem>) => setItems(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const itemLabel = def.items?.label ?? "";

  return (
    <Panel
      title={def.label}
      description={def.help}
      actions={
        <span className="flex items-center gap-2">
          <span className="rounded-sm border border-ink/15 px-1.5 py-0.5 font-mono text-[0.6rem] tracking-wider text-muted uppercase">Part {index + 1}</span>
          <Button type="button" variant="ghost" size="sm" onClick={onReset} title="Back to the original wording">
            <RotateCcw />
            Reset
          </Button>
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {fields.map(([field, label]) =>
          field === "body" ? (
            <div key={field} className="md:col-span-2">
              <RichTextArea id={`${def.key}-${field}`} label={label} value={block.body ?? ""} onChange={(body) => onChange({ body })} rows={5} />
            </div>
          ) : (
            <Field key={field} label={label} hint={FIELD_HINTS[field]} className={cn(field === "subtitle" && "md:col-span-2")}>
              {field === "subtitle" ? (
                <TextArea value={block[field] ?? ""} onChange={(v) => onChange({ [field]: v })} rows={2} />
              ) : (
                <TextInput value={block[field] ?? ""} onChange={(v) => onChange({ [field]: v })} />
              )}
            </Field>
          ),
        )}
      </div>

      {def.items && (
        <div className="mt-7 border-t border-dashed border-ink/15 pt-6">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[0.65rem] tracking-[0.2em] text-accent uppercase">
              {itemLabel}s · {items.length}
            </p>
            {items.length === 0 && <p className="text-xs text-muted">None yet, so this part is hidden on the site.</p>}
          </div>
          <ol className="space-y-4">
            {items.map((item, i) => (
              <li key={i} className="rounded-lg border border-ink/10 bg-surface p-4 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {itemLabel} {i + 1}
                    {item.title || item.meta ? <span className="font-normal text-muted"> · {item.title || item.meta}</span> : null}
                  </span>
                  <span className="flex">
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Move up" title="Move up" disabled={i === 0} onClick={() => setItems(move(items, i, i - 1))}>
                      <ArrowUp />
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Move down" title="Move down" disabled={i === items.length - 1} onClick={() => setItems(move(items, i, i + 1))}>
                      <ArrowDown />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${itemLabel.toLowerCase()} ${i + 1}`}
                      title="Remove"
                      onClick={() => setItems(items.filter((_, j) => j !== i))}
                      className="hover:bg-red-500/10 hover:text-red-600"
                    >
                      <Trash2 />
                    </Button>
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {(Object.entries(def.items!.fields) as [ItemField, string][]).map(([field, label]) => (
                    <Field key={field} label={label} className={cn((field === "text" || field === "icon") && "md:col-span-2")}>
                      {field === "icon" ? (
                        <IconPicker value={item.icon} onChange={(icon) => setItem(i, { icon })} />
                      ) : field === "text" ? (
                        <TextArea value={item.text ?? ""} onChange={(text) => setItem(i, { text })} rows={label.includes("one per line") ? 5 : 2} />
                      ) : (
                        <TextInput value={item[field] ?? ""} onChange={(v) => setItem(i, { [field]: v })} />
                      )}
                    </Field>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => setItems([...items, {}])}>
            <Plus />
            Add {itemLabel.toLowerCase()}
          </Button>
        </div>
      )}
    </Panel>
  );
}

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
