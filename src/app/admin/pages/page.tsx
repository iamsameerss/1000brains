"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Edit2, ExternalLink, FileText, Plus, Save, Search, Trash2 } from "lucide-react";
import RichTextArea from "@/components/admin/RichTextArea";
import { DraftBadge, PublishToggle } from "@/components/admin/PublishControls";
import { slugify } from "@/lib/pages";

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

const inputClass =
  "w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm focus:outline-none focus:ring-2 focus:ring-accent/40";

export default function AdminPagesPage() {
  const [items, setItems] = useState<PageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<PageForm | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    fetch("/api/pages")
      .then((r) => (r.ok ? r.json() : []))
      .then(setItems)
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  function startNew() {
    setError("");
    setSlugTouched(false);
    setForm({ ...EMPTY });
  }

  async function startEdit(id: string) {
    setError("");
    setSlugTouched(true);
    const res = await fetch(`/api/pages/${id}`);
    if (!res.ok) {
      setError("Could not open that page.");
      return;
    }
    const page = await res.json();
    setForm({
      _id: page._id,
      title: page.title,
      slug: page.slug,
      excerpt: page.excerpt || "",
      content: page.content || "",
      published: page.published !== false,
      source: page.source,
    });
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
      load();
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this page? This cannot be undone.")) return;
    const res = await fetch(`/api/pages/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((p) => p._id !== id));
  }

  // ---------- Editor ----------
  if (form) {
    return (
      <form onSubmit={save} className="max-w-4xl font-body space-y-5">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setForm(null)}
            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All pages
          </button>
          <div className="flex items-center gap-2">
            {form._id && form.published && (
              <Link
                href={`/pages/${form.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm rounded-xl border border-[var(--border)] hover:border-accent/40"
              >
                <ExternalLink className="w-4 h-4" />
                View
              </Link>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors shadow-lg shadow-accent/20 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save page"}
            </button>
          </div>
        </div>

        {error && <p className="p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm">{error}</p>}

        <div className="glass-card p-6 space-y-4">
          <input
            required
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              setForm({ ...form, title, slug: slugTouched ? form.slug : slugify(title) });
            }}
            placeholder="Page title"
            className="w-full bg-transparent text-2xl md:text-3xl font-heading font-bold focus:outline-none placeholder:text-muted/50"
          />
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>Address:</span>
            <span className="font-mono">/pages/</span>
            <input
              required
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm({ ...form, slug: e.target.value });
              }}
              onBlur={() => setForm({ ...form, slug: slugify(form.slug) })}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              title="Lowercase letters, numbers and dashes"
              className="flex-1 min-w-40 px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>
          {form.source?.link && (
            <p className="text-xs text-muted">
              Imported from{" "}
              <a href={form.source.link} target="_blank" rel="noopener noreferrer" className="underline">
                WordPress
              </a>
              . Check the layout before publishing.
            </p>
          )}
        </div>

        <RichTextArea
          id="page-content"
          label="Content"
          value={form.content}
          onChange={(content) => setForm({ ...form, content })}
          placeholder="Write the page…"
          rows={18}
        />

        <div className="glass-card p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-muted">Summary (used by search engines and link previews)</label>
            <textarea
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              maxLength={500}
              rows={2}
              className={`${inputClass} resize-none`}
            />
          </div>
          <PublishToggle checked={form.published} onChange={(published) => setForm({ ...form, published })} />
          <p className="text-xs text-muted">
            To show a page in the site menu, add a link to <span className="font-mono">/pages/{form.slug || "…"}</span> under
            Navigation.
          </p>
        </div>
      </form>
    );
  }

  // ---------- List ----------
  const q = search.toLowerCase();
  const filtered = items.filter((p) => p.title.toLowerCase().includes(q) || p.slug.includes(q));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Pages</h1>
          <p className="text-sm text-muted font-body">Long-form pages such as Publications, Awards or Students</p>
        </div>
        <button
          onClick={startNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-body font-medium hover:bg-accent-dark transition-colors shadow-lg shadow-accent/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New page
        </button>
      </div>

      {error && <p className="mb-4 p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm">{error}</p>}

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          type="text"
          placeholder="Search pages..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-body text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all"
        />
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full mx-auto" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <FileText className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <p className="text-muted font-body">
            {search ? "No matches" : "No pages yet. Create one, or import pages from WordPress under Import."}
          </p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          {filtered.map((page, i) => (
            <motion.div
              key={page._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: Math.min(i, 10) * 0.03 }}
              className="flex items-center gap-4 p-4 border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-alt)] transition-colors font-body"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">
                  {page.title}
                  <DraftBadge published={page.published} />
                </p>
                <p className="text-xs text-muted font-mono truncate">/pages/{page.slug}</p>
              </div>
              {page.source?.wpId && <span className="text-[10px] text-muted hidden sm:inline">from WordPress</span>}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => startEdit(page._id)}
                  title="Edit"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => remove(page._id)}
                  title="Delete"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
