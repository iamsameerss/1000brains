"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, CheckCircle, ExternalLink, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import RichTextArea from "@/components/admin/RichTextArea";
import DynamicIcon from "@/components/ui/DynamicIcon";
import { cn } from "@/lib/utils";
import {
  ICON_NAMES,
  PAGE_DEFS,
  type BlockDef,
  type BlockField,
  type BlockItem,
  type ItemField,
  type PageBlock,
  type PageBlocks,
} from "@/lib/page-content";

const inputClass =
  "w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm focus:outline-none focus:ring-2 focus:ring-accent/40";

export default function AdminPageTextPage() {
  const [pageKey, setPageKey] = useState(PAGE_DEFS[0].key);
  const [blocks, setBlocks] = useState<PageBlocks | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const pageDef = PAGE_DEFS.find((p) => p.key === pageKey)!;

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
      .catch(() => !cancelled && setError("Could not load this page's text."));
    return () => {
      cancelled = true;
    };
  }, [pageKey]);

  function switchPage(key: string) {
    if (key === pageKey) return;
    if (dirty && !confirm("You have unsaved changes on this page. Leave without saving?")) return;
    setBlocks(null);
    setPageKey(key);
  }

  function updateBlock(key: string, patch: Partial<PageBlock>) {
    setBlocks((prev) => (prev ? { ...prev, [key]: { ...prev[key], ...patch } } : prev));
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
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="font-body">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Page Text</h1>
          <p className="text-sm text-muted">Headings, introductions, timelines and cards on each page of the site</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={pageDef.path}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm rounded-xl border border-[var(--border)] hover:border-accent/40"
          >
            <ExternalLink className="w-4 h-4" />
            View page
          </Link>
          <button
            onClick={save}
            disabled={saving || !blocks || !dirty}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors shadow-lg shadow-accent/20 disabled:opacity-50 cursor-pointer"
          >
            {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? "Saved!" : saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      <div className="flex gap-1 p-1 mb-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
        {PAGE_DEFS.map((p) => (
          <button
            key={p.key}
            onClick={() => switchPage(p.key)}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer",
              p.key === pageKey ? "bg-accent/10 text-accent" : "text-muted hover:text-foreground"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-4 p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm">{error}</p>}

      {!blocks ? (
        !error && (
          <div className="text-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full mx-auto" />
          </div>
        )
      ) : (
        <div className="space-y-6 max-w-4xl">
          {pageDef.blocks.map((def) => (
            <BlockEditor
              key={`${pageKey}-${def.key}`}
              def={def}
              block={blocks[def.key] ?? {}}
              onChange={(patch) => updateBlock(def.key, patch)}
              onReset={() => {
                if (confirm(`Put "${def.label}" back to its original wording?`)) {
                  setBlocks((prev) => (prev ? { ...prev, [def.key]: { ...def.defaults } } : prev));
                  setDirty(true);
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function BlockEditor({
  def,
  block,
  onChange,
  onReset,
}: {
  def: BlockDef;
  block: PageBlock;
  onChange: (patch: Partial<PageBlock>) => void;
  onReset: () => void;
}) {
  const fields = Object.entries(def.fields) as [BlockField, string][];
  const items = block.items ?? [];

  function setItems(next: BlockItem[]) {
    onChange({ items: next });
  }

  return (
    <section className="glass-card p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-heading font-semibold text-lg">{def.label}</h2>
          {def.help && <p className="text-xs text-muted mt-0.5">{def.help}</p>}
        </div>
        <button
          type="button"
          onClick={onReset}
          title="Back to the original wording"
          className="inline-flex items-center gap-1 text-xs text-muted hover:text-accent cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map(([field, label]) =>
          field === "body" ? (
            <div key={field} className="md:col-span-2">
              <RichTextArea
                id={`${def.key}-${field}`}
                label={label}
                value={block.body ?? ""}
                onChange={(body) => onChange({ body })}
                rows={5}
              />
            </div>
          ) : (
            <div key={field} className={cn(field === "subtitle" && "md:col-span-2")}>
              <label className="block text-xs font-semibold mb-1 text-muted">{label}</label>
              {field === "subtitle" ? (
                <textarea
                  value={block[field] ?? ""}
                  onChange={(e) => onChange({ [field]: e.target.value })}
                  rows={2}
                  className={`${inputClass} resize-none`}
                />
              ) : (
                <input value={block[field] ?? ""} onChange={(e) => onChange({ [field]: e.target.value })} className={inputClass} />
              )}
            </div>
          )
        )}
      </div>

      {def.items && (
        <div className="pt-2 space-y-3">
          <h3 className="text-sm font-semibold">{def.items.label}s</h3>
          {items.length === 0 && <p className="text-sm text-muted">None yet: this part of the page is hidden.</p>}
          {items.map((item, i) => (
            <div key={i} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted">
                  {def.items!.label} {i + 1}
                </span>
                <div className="flex items-center gap-1">
                  <IconBtn title="Move up" disabled={i === 0} onClick={() => setItems(move(items, i, i - 1))}>
                    <ArrowUp className="w-3.5 h-3.5" />
                  </IconBtn>
                  <IconBtn title="Move down" disabled={i === items.length - 1} onClick={() => setItems(move(items, i, i + 1))}>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </IconBtn>
                  <IconBtn title="Remove" danger onClick={() => setItems(items.filter((_, j) => j !== i))}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </IconBtn>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(Object.entries(def.items!.fields) as [ItemField, string][]).map(([field, label]) => (
                  <div key={field} className={cn(field === "text" && "md:col-span-2")}>
                    <label className="block text-xs font-semibold mb-1 text-muted">{label}</label>
                    {field === "icon" ? (
                      <IconPicker
                        value={item.icon}
                        onChange={(icon) => setItems(items.map((it, j) => (j === i ? { ...it, icon } : it)))}
                      />
                    ) : field === "text" ? (
                      <textarea
                        value={item.text ?? ""}
                        onChange={(e) => setItems(items.map((it, j) => (j === i ? { ...it, text: e.target.value } : it)))}
                        rows={2}
                        className={`${inputClass} resize-none`}
                      />
                    ) : (
                      <input
                        value={item[field] ?? ""}
                        onChange={(e) => setItems(items.map((it, j) => (j === i ? { ...it, [field]: e.target.value } : it)))}
                        className={inputClass}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setItems([...items, {}])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-[var(--border)] hover:border-accent/40 hover:text-accent transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add {def.items.label.toLowerCase()}
          </button>
        </div>
      )}
    </section>
  );
}

function IconPicker({ value, onChange }: { value?: string; onChange: (icon: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {ICON_NAMES.map((name) => (
        <button
          key={name}
          type="button"
          title={name}
          aria-label={name}
          aria-pressed={value === name}
          onClick={() => onChange(name)}
          className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center border transition-colors cursor-pointer",
            value === name
              ? "border-accent bg-accent/10 text-accent"
              : "border-transparent text-muted hover:text-accent hover:bg-accent/5"
          )}
        >
          <DynamicIcon name={name} className="w-4 h-4" />
        </button>
      ))}
    </div>
  );
}

function IconBtn({
  title,
  onClick,
  disabled,
  danger,
  children,
}: {
  title: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "w-7 h-7 rounded-lg flex items-center justify-center text-muted transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default",
        danger ? "hover:text-red-500 hover:bg-red-500/10" : "hover:text-accent hover:bg-accent/10"
      )}
    >
      {children}
    </button>
  );
}

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
