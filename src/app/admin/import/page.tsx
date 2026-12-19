"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle, Download, ExternalLink, Loader2, RefreshCw } from "lucide-react";

interface WpPageRow {
  id: number;
  title: string;
  link: string;
  modified: string;
  words: number;
  importedSlug: string | null;
}

export default function AdminImportPage() {
  return (
    <div className="font-body space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-heading font-bold">Import</h1>
        <p className="text-sm text-muted">
          Bring existing content into the admin. Everything imported arrives as a <strong>draft</strong>: nothing appears
          on the site until you review it and switch it to Published.
        </p>
      </div>
      <WordPressImport />
      <BlogImport />
      <BuiltinImport />
      <SiteSetup />
    </div>
  );
}

async function getWpPages(): Promise<{ pages: WpPageRow[]; site: string }> {
  const res = await fetch("/api/admin/wordpress");
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "Could not reach WordPress");
  return data;
}

function WordPressImport() {
  const [rows, setRows] = useState<WpPageRow[] | null>(null);
  const [site, setSite] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ imported: string[]; skipped: string[] } | null>(null);

  function applyList(data: { pages: WpPageRow[]; site: string }) {
    setRows(data.pages);
    setSite(data.site);
    setSelected(new Set());
    setError("");
  }

  function showError(err: unknown) {
    setError(err instanceof Error ? err.message : "Could not reach WordPress");
  }

  async function load() {
    setLoading(true);
    await getWpPages().then(applyList, showError).finally(() => setLoading(false));
  }

  useEffect(() => {
    getWpPages()
      .then(applyList, showError)
      .finally(() => setLoading(false));
  }, []);

  async function runImport() {
    setImporting(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/admin/wordpress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [...selected] }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Import failed");
      setResult(data);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImporting(false);
    }
  }

  const importable = rows?.filter((r) => !r.importedSlug && r.words > 0) ?? [];
  const allSelected = importable.length > 0 && importable.every((r) => selected.has(r.id));

  function toggle(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section className="glass-card p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-heading font-semibold text-lg">Pages from WordPress</h2>
          <p className="text-xs text-muted mt-0.5">
            {site ? <>From {site}. </> : null}
            Imported pages appear under <Link href="/admin/pages" className="underline">Pages</Link>, with their text,
            images, tables and YouTube videos.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && <p className="p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm">{error}</p>}
      {result && (
        <p className="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-sm">
          Imported {result.imported.length} page{result.imported.length === 1 ? "" : "s"} as drafts
          {result.skipped.length > 0 && ` (${result.skipped.length} already imported)`}. Review them under{" "}
          <Link href="/admin/pages" className="underline">Pages</Link>.
        </p>
      )}

      {loading && !rows ? (
        <div className="py-8 text-center">
          <Loader2 className="w-5 h-5 animate-spin mx-auto text-muted" />
        </div>
      ) : rows && rows.length > 0 ? (
        <>
          <div className="rounded-xl border border-[var(--border)] overflow-hidden">
            <label className="flex items-center gap-3 px-4 py-2.5 bg-[var(--surface-alt)] text-xs font-semibold text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={() => setSelected(allSelected ? new Set() : new Set(importable.map((r) => r.id)))}
                disabled={importable.length === 0}
              />
              Select all not yet imported ({importable.length})
            </label>
            {rows.map((row) => {
              const disabled = !!row.importedSlug || row.words === 0;
              return (
                <label
                  key={row.id}
                  className={`flex items-center gap-3 px-4 py-2.5 border-t border-[var(--border)] text-sm ${
                    disabled ? "opacity-60" : "cursor-pointer hover:bg-[var(--surface-alt)]"
                  }`}
                >
                  <input type="checkbox" checked={selected.has(row.id)} disabled={disabled} onChange={() => toggle(row.id)} />
                  <span className="flex-1 min-w-0 truncate">{row.title}</span>
                  <span className="text-xs text-muted whitespace-nowrap">
                    {row.importedSlug ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600">
                        <CheckCircle className="w-3.5 h-3.5" /> imported
                      </span>
                    ) : row.words === 0 ? (
                      "empty"
                    ) : (
                      `${row.words.toLocaleString()} words`
                    )}
                  </span>
                  <a
                    href={row.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    title="Open on WordPress"
                    className="text-muted hover:text-accent"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </label>
              );
            })}
          </div>
          <button
            type="button"
            onClick={runImport}
            disabled={importing || selected.size === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors shadow-lg shadow-accent/20 disabled:opacity-50 cursor-pointer"
          >
            {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {importing ? "Importing…" : `Import ${selected.size || ""} as drafts`}
          </button>
        </>
      ) : (
        !error && <p className="text-sm text-muted">No pages found on the WordPress site.</p>
      )}
    </section>
  );
}

function BlogImport() {
  const [status, setStatus] = useState<{ total: number; imported: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    fetch("/api/admin/wordpress/posts")
      .then((r) => (r.ok ? r.json() : null))
      .then(setStatus)
      .catch(() => setStatus(null));

  useEffect(() => {
    load();
  }, []);

  async function run() {
    setRunning(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/wordpress/posts", { method: "POST" });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Import failed");
      setMessage(data.added ? `Imported ${data.added} new ${data.added === 1 ? "post" : "posts"}.` : "Nothing new: every post was already imported.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setRunning(false);
    }
  }

  const missing = status ? Math.max(0, status.total - status.imported) : null;

  return (
    <section className="glass-card p-6 space-y-3">
      <h2 className="font-heading font-semibold text-lg">Blog posts from WordPress</h2>
      <p className="text-sm text-muted">
        Copies the WordPress blog into the site, so Global Classroom › Blog keeps working without WordPress. Posts
        already imported are skipped, so run it again after posting on WordPress. Blog posts are published straight
        away; edit or hide them under <Link href="/admin/posts" className="underline">Blog</Link>.
      </p>
      {status && (
        <p className="text-sm">
          {status.imported} of {status.total} posts imported
          {missing === 0 && <CheckCircle className="inline w-4 h-4 ml-1.5 text-emerald-500 align-[-3px]" />}
        </p>
      )}
      {error && <p className="p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm">{error}</p>}
      {message && <p className="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-sm">{message}</p>}
      <button
        type="button"
        onClick={run}
        disabled={running || missing === 0}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium hover:border-accent/40 hover:text-accent transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
      >
        {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        {running ? "Importing… this can take a few minutes" : missing ? `Import ${missing} new posts` : "Import new posts"}
      </button>
    </section>
  );
}

function BuiltinImport() {
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function run() {
    if (!confirm("Copy the old built-in sample films, projects, courses, research, testimonials and talks into the admin as drafts?")) return;
    setRunning(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/import-builtin", { method: "POST" });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Import failed");
      const added = Object.entries(data.added as Record<string, number>)
        .filter(([, n]) => n > 0)
        .map(([k, n]) => `${n} ${k}`);
      setMessage(added.length ? `Added as drafts: ${added.join(", ")}.` : "Nothing new to add: everything was already imported.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="glass-card p-6 space-y-3">
      <h2 className="font-heading font-semibold text-lg">Old built-in sample content</h2>
      <p className="text-sm text-muted">
        Before this admin existed, the site showed built-in sample films, projects, courses, research papers,
        testimonials and talks. They are no longer shown. Import them here if you want to keep any of them. Some were
        placeholder text (for example the testimonials and paper details), so check each one before publishing it.
      </p>
      {error && <p className="p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm">{error}</p>}
      {message && <p className="p-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-sm">{message}</p>}
      <button
        type="button"
        onClick={run}
        disabled={running}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium hover:border-accent/40 hover:text-accent transition-colors disabled:opacity-50 cursor-pointer"
      >
        {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        Import sample content as drafts
      </button>
    </section>
  );
}

function SiteSetup() {
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");

  async function run() {
    setRunning(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/seed");
      const data = await res.json().catch(() => null);
      setMessage(res.ok ? "Done. Navigation and traits are in place." : data?.error || "Setup failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="glass-card p-6 space-y-3">
      <h2 className="font-heading font-semibold text-lg">Site setup</h2>
      <p className="text-sm text-muted">
        Creates the default menu and the 10 traits if they are missing. Safe to run again: existing items are kept.
      </p>
      {message && <p className="text-sm text-muted">{message}</p>}
      <button
        type="button"
        onClick={run}
        disabled={running}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium hover:border-accent/40 hover:text-accent transition-colors disabled:opacity-50 cursor-pointer"
      >
        {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
        Set up menu and traits
      </button>
    </section>
  );
}
