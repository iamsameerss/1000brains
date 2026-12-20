"use client";

// Import: fill in many items at once from a spreadsheet, bring pages from the
// old WordPress site, the old built-in sample content, and the default menu
// and traits into the admin.
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, ExternalLink, FileSpreadsheet, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Notice, useConfirm, useToast } from "@/components/admin/kit/feedback";
import { ImportRowsSkeleton } from "@/components/admin/kit/skeletons";
import { AdminPageHeader, Panel } from "@/components/admin/kit/layout";
import { useAdminStats } from "@/components/admin/AdminShell";
import { SheetUpload } from "@/components/admin/SheetUpload";
import { CONTENT_TABS } from "@/lib/content-sheet";
import { cn } from "@/lib/utils";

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
    <div>
      <AdminPageHeader
        group="Setup"
        title="Import"
        description="Bring existing content into the admin. Everything imported arrives as a draft: nothing shows on the site until you check it and switch it to Live."
      />
      <div className="space-y-8">
        <SpreadsheetImport />
        <WordPressImport />
        <BuiltinImport />
        <SiteSetup />
      </div>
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
  const toast = useToast();
  const { refresh } = useAdminStats();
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
      toast(`Imported ${data.imported.length} page${data.imported.length === 1 ? "" : "s"} as drafts.`);
      refresh();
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
    <Panel
      tape
      title="Pages from WordPress"
      description={
        <>
          {site ? <>From {site}. </> : null}
          Tick the pages to bring over. Each arrives under{" "}
          <Link href="/admin/pages" className="font-medium text-primary underline dark:text-accent-light">
            Extra pages
          </Link>{" "}
          with its text, pictures, tables and YouTube videos.
        </>
      }
      actions={
        <Button type="button" variant="ghost" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={cn(loading && "animate-spin")} />
          Refresh list
        </Button>
      }
    >
      <div className="space-y-4">
        {error && <Notice tone="error">{error}</Notice>}
        {result && (
          <Notice tone="success">
            Imported {result.imported.length} page{result.imported.length === 1 ? "" : "s"} as drafts
            {result.skipped.length > 0 && ` (${result.skipped.length} already imported)`}. Check them under{" "}
            <Link href="/admin/pages" className="font-medium underline">
              Extra pages
            </Link>{" "}
            and switch each to Live when it is ready.
          </Notice>
        )}

        {loading && !rows ? (
          <ImportRowsSkeleton />
        ) : rows && rows.length > 0 ? (
          <>
            <div className="overflow-hidden rounded-lg border border-ink/10 bg-surface">
              <label className="flex cursor-pointer items-center gap-3 bg-ink/[0.04] px-4 py-2.5 font-mono text-[0.65rem] tracking-[0.15em] text-muted uppercase">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--accent)]"
                  checked={allSelected}
                  onChange={() => setSelected(allSelected ? new Set() : new Set(importable.map((r) => r.id)))}
                  disabled={importable.length === 0}
                />
                Select all not yet imported ({importable.length})
              </label>
              <ul>
                {rows.map((row) => {
                  const disabled = !!row.importedSlug || row.words === 0;
                  return (
                    <li key={row.id} className="border-t border-ink/10">
                      <label className={cn("flex items-center gap-3 px-4 py-3 text-sm", disabled ? "opacity-60" : "cursor-pointer hover:bg-ink/[0.03]")}>
                        <input type="checkbox" className="size-4 accent-[var(--accent)]" checked={selected.has(row.id)} disabled={disabled} onChange={() => toggle(row.id)} />
                        <span className="min-w-0 flex-1 truncate font-medium">{row.title}</span>
                        <span className="font-mono text-[0.65rem] whitespace-nowrap text-muted">
                          {row.importedSlug ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="size-3.5" /> imported
                            </span>
                          ) : row.words === 0 ? (
                            "empty page"
                          ) : (
                            `${row.words.toLocaleString()} words`
                          )}
                        </span>
                        <a href={row.link} target="_blank" rel="noopener noreferrer" title="Open on WordPress" aria-label={`Open ${row.title} on WordPress`} className="text-muted hover:text-accent">
                          <ExternalLink className="size-3.5" />
                        </a>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
            <Button type="button" onClick={runImport} disabled={importing || selected.size === 0}>
              {importing ? <Loader2 className="animate-spin" /> : <Download />}
              {importing ? "Importing…" : selected.size ? `Import ${selected.size} as draft${selected.size === 1 ? "" : "s"}` : "Tick pages to import"}
            </Button>
          </>
        ) : (
          !error && <p className="text-sm text-muted">No pages found on the WordPress site.</p>
        )}
      </div>
    </Panel>
  );
}

function SpreadsheetImport() {
  return (
    <Panel
      tape
      title="Spreadsheet"
      description="Write many items at once in Excel or Google Sheets, then upload the file here. Good for adding a whole list of films, talks or papers in one go."
    >
      <ol className="space-y-4">
        <li className="flex gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent font-mono text-xs font-bold text-white">1</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground">Download the template</p>
            <p className="mt-0.5 text-sm leading-relaxed text-muted">
              One tab for each section: {CONTENT_TABS.map((t) => t.name).join(", ")}. Each column explains what goes in it, with an example row. The first tab, “Start here”,
              explains how to add pictures.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-3">
              <a href="/api/admin/import/template" download>
                <FileSpreadsheet />
                Download the template (.xlsx)
              </a>
            </Button>
          </div>
        </li>
        <li className="flex gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent font-mono text-xs font-bold text-white">2</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground">Fill it in</p>
            <p className="mt-0.5 text-sm leading-relaxed text-muted">
              One row per item. In Google Sheets, open it with File → Import, and download it again as .xlsx when you&rsquo;re done.
            </p>
          </div>
        </li>
        <li className="flex gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent font-mono text-xs font-bold text-white">3</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground">Upload it here</p>
            <p className="mt-0.5 mb-3 text-sm leading-relaxed text-muted">You&rsquo;ll see a check of every row first. New items arrive as drafts, with their pictures copied to the site.</p>
            <SheetUpload />
          </div>
        </li>
      </ol>
    </Panel>
  );
}

function BuiltinImport() {
  const confirm = useConfirm();
  const toast = useToast();
  const { refresh } = useAdminStats();
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function run() {
    const ok = await confirm({
      title: "Import the old sample content?",
      body: "The old built-in films, projects, courses, research papers, testimonials and talks are copied into the admin as drafts. Nothing already there is changed, and nothing shows on the site until you switch it to Live.",
      confirmLabel: "Import as drafts",
    });
    if (!ok) return;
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
      const text = added.length ? `Added as drafts: ${added.join(", ")}.` : "Nothing new to add: everything was already imported.";
      setMessage(text);
      toast(text);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <Panel title="Old built-in sample content" description="Before this admin existed, the site showed built-in sample films, projects, courses, research papers, testimonials and talks. They are no longer shown. Import them if you want to keep any.">
      <div className="space-y-4">
        <Notice tone="warning">Some of these were placeholder text, such as the testimonials and paper details. Check each one before you make it Live.</Notice>
        {error && <Notice tone="error">{error}</Notice>}
        {message && <Notice tone="success">{message}</Notice>}
        <Button type="button" variant="outline" onClick={run} disabled={running}>
          {running ? <Loader2 className="animate-spin" /> : <Download />}
          Import sample content as drafts
        </Button>
      </div>
    </Panel>
  );
}

function SiteSetup() {
  const toast = useToast();
  const { refresh } = useAdminStats();
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function run() {
    setRunning(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/seed");
      const data = await res.json().catch(() => null);
      const next = res.ok ? { ok: true, text: "Done. The menu and the traits are in place." } : { ok: false, text: data?.error || "Setup failed" };
      setMessage(next);
      if (next.ok) {
        toast(next.text);
        refresh();
      }
    } catch {
      setMessage({ ok: false, text: "Setup failed. Check your internet connection and try again." });
    } finally {
      setRunning(false);
    }
  }

  return (
    <Panel title="Menu and traits" description="Creates the default menu links and the 10 home page traits if they are missing. Safe to run again: anything already there is kept as it is.">
      <div className="space-y-4">
        {message && <Notice tone={message.ok ? "success" : "error"}>{message.text}</Notice>}
        <Button type="button" variant="outline" onClick={run} disabled={running}>
          {running ? <Loader2 className="animate-spin" /> : <RefreshCw />}
          Set up menu and traits
        </Button>
      </div>
    </Panel>
  );
}
