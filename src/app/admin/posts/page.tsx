"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit2, ExternalLink, PenTool, Plus, Save, Search, Trash2 } from "lucide-react";
import RichTextArea from "@/components/admin/RichTextArea";
import ImageField from "@/components/admin/ImageField";
import { DraftBadge, PublishToggle } from "@/components/admin/PublishControls";
import { slugify } from "@/lib/pages";

interface PostSummary {
  _id: string;
  title: string;
  slug: string;
  date: string;
  published: boolean;
  source?: { wpId?: number };
}

interface PostForm {
  _id?: string;
  title: string;
  slug: string;
  /** yyyy-mm-dd, for the date input. */
  date: string;
  excerpt: string;
  content: string;
  coverImage: string;
  published: boolean;
  source?: { link?: string };
}

const today = () => new Date().toISOString().slice(0, 10);
const EMPTY: PostForm = { title: "", slug: "", date: "", excerpt: "", content: "", coverImage: "", published: true };
const PAGE_SIZE = 50;

const inputClass =
  "w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm focus:outline-none focus:ring-2 focus:ring-accent/40";

const formatDay = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

export default function AdminPostsPage() {
  const [items, setItems] = useState<PostSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);
  const [form, setForm] = useState<PostForm | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    fetch("/api/posts")
      .then((r) => (r.ok ? r.json() : []))
      .then(setItems)
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  function startNew() {
    setError("");
    setSlugTouched(false);
    setForm({ ...EMPTY, date: today() });
  }

  async function startEdit(id: string) {
    setError("");
    setSlugTouched(true);
    const res = await fetch(`/api/posts/${id}`);
    if (!res.ok) {
      setError("Could not open that post.");
      return;
    }
    const post = await res.json();
    setForm({
      _id: post._id,
      title: post.title,
      slug: post.slug || "",
      date: post.date ? String(post.date).slice(0, 10) : today(),
      excerpt: post.excerpt || "",
      content: post.content || "",
      coverImage: post.coverImage || "",
      published: post.published !== false,
      source: post.source,
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      const { _id, title, slug, date, excerpt, content, coverImage, published } = form;
      const res = await fetch(_id ? `/api/posts/${_id}` : "/api/posts", {
        method: _id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, slug, date: date || undefined, excerpt, content, coverImage, published }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || "Could not save the post.");
        return;
      }
      setForm(null);
      load();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((p) => p._id !== id));
    else alert("Could not delete this post. Please try again.");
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
            All posts
          </button>
          <div className="flex items-center gap-2">
            {form._id && form.published && form.slug && (
              <Link
                href={`/global-classroom/blog/${form.slug}`}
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
              {saving ? "Saving…" : "Save post"}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm">
            {error}
          </p>
        )}

        <div className="glass-card p-6 space-y-4">
          <input
            required
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              setForm({ ...form, title, slug: slugTouched ? form.slug : slugify(title) });
            }}
            placeholder="Post title"
            className="w-full bg-transparent text-2xl md:text-3xl font-heading font-bold focus:outline-none placeholder:text-muted/50"
          />
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>Address:</span>
            <span className="font-mono">/global-classroom/blog/</span>
            <input
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm({ ...form, slug: e.target.value });
              }}
              onBlur={() => setForm({ ...form, slug: slugify(form.slug) })}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              title="Lowercase letters, numbers and dashes"
              placeholder="made from the title"
              className="flex-1 min-w-40 px-2 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>
          {form._id && (
            <p className="text-xs text-muted">Changing the address breaks links people have already shared.</p>
          )}
        </div>

        <RichTextArea
          id="post-content"
          label="Content"
          value={form.content}
          onChange={(content) => setForm({ ...form, content })}
          placeholder="Write the post…"
          rows={18}
        />

        <div className="glass-card p-6 space-y-4">
          <div>
            <label htmlFor="post-date" className="block text-xs font-semibold mb-1 text-muted">
              Date
            </label>
            <input
              id="post-date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className={`${inputClass} max-w-48`}
            />
          </div>
          <ImageField label="Cover image (left empty, the first picture in the post is used)" value={form.coverImage} onChange={(coverImage) => setForm({ ...form, coverImage })} />
          <div>
            <label htmlFor="post-excerpt" className="block text-xs font-semibold mb-1 text-muted">
              Summary (shown on the blog cards; left empty, it is taken from the start of the post)
            </label>
            <textarea
              id="post-excerpt"
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              maxLength={1000}
              rows={3}
              className={`${inputClass} resize-none`}
            />
          </div>
          <PublishToggle checked={form.published} onChange={(published) => setForm({ ...form, published })} />
        </div>
      </form>
    );
  }

  // ---------- List ----------
  const q = search.toLowerCase();
  const filtered = items.filter((p) => p.title.toLowerCase().includes(q) || p.slug?.includes(q));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">Blog</h1>
          <p className="text-sm text-muted font-body">
            Posts shown in Global Classroom › Blog{items.length > 0 && ` · ${items.length} posts`}
          </p>
        </div>
        <button
          onClick={startNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-body font-medium hover:bg-accent-dark transition-colors shadow-lg shadow-accent/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New post
        </button>
      </div>

      {error && <p className="mb-4 p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm">{error}</p>}

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          type="text"
          placeholder="Search posts..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setShown(PAGE_SIZE);
          }}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-body text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all"
        />
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full mx-auto" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <PenTool className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <p className="text-muted font-body">
            {search ? "No matches" : "No posts yet. Write one, or import the WordPress blog under Import."}
          </p>
        </div>
      ) : (
        <>
          <div className="glass-card overflow-hidden">
            {filtered.slice(0, shown).map((post) => (
              <div
                key={post._id}
                className="flex items-center gap-4 p-4 border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-alt)] transition-colors font-body"
              >
                <span className="w-24 shrink-0 text-xs text-muted">{formatDay(post.date)}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {post.title}
                    <DraftBadge published={post.published} />
                  </p>
                  <p className="text-xs text-muted font-mono truncate">/global-classroom/blog/{post.slug}</p>
                </div>
                {post.source?.wpId && <span className="text-[10px] text-muted hidden sm:inline">from WordPress</span>}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => startEdit(post._id)}
                    title="Edit"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => remove(post._id)}
                    title="Delete"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {filtered.length > shown && (
            <div className="text-center mt-6">
              <button
                onClick={() => setShown((n) => n + PAGE_SIZE)}
                className="px-5 py-2 rounded-xl border border-[var(--border)] text-sm font-body hover:border-accent/40 cursor-pointer"
              >
                Show more ({filtered.length - shown} left)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
