"use client";

// Step 3 of the spreadsheet import: upload the filled-in sheet, see a check of
// every row, choose what happens to rows already in the admin, then import in
// small batches with a progress bar. New items arrive as drafts.
import { useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, FileSpreadsheet, Loader2, RotateCcw, Upload, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Notice, StatusStamp, useToast } from "@/components/admin/kit/feedback";
import { inputBase } from "@/components/admin/kit/fields";
import { useAdminStats } from "@/components/admin/AdminShell";
import type { CheckedSheet, CheckedSheetRow, ImportedRow } from "@/lib/content-sheet";
import { cn } from "@/lib/utils";

const BATCH = 5;

type Tab = CheckedSheet["tabs"][number];
type Choice = "skip" | "update";
const key = (tab: Tab, row: CheckedSheetRow) => `${tab.collection}:${row.row}`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Whether a row will be imported, given what was chosen for duplicates. */
function willImport(row: CheckedSheetRow, choice: Choice | undefined) {
  if (row.errors.length) return false;
  return !row.existing || choice === "update";
}

export function SheetUpload() {
  const toast = useToast();
  const { refresh } = useAdminStats();
  const input = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [sheet, setSheet] = useState<CheckedSheet | null>(null);
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [results, setResults] = useState<Record<string, ImportedRow> | null>(null);
  const [dragging, setDragging] = useState(false);

  function reset() {
    setFileName("");
    setError("");
    setSheet(null);
    setChoices({});
    setProgress(null);
    setResults(null);
    if (input.current) input.current.value = "";
  }

  async function check(file: File) {
    reset();
    setFileName(file.name);
    if (!/\.xlsx$/i.test(file.name)) {
      setError("Please choose an Excel file (.xlsx). In Google Sheets: File → Download → Microsoft Excel (.xlsx).");
      return;
    }
    setChecking(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/import/sheet", { method: "POST", body: form });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "The file couldn't be checked. Please try again.");
      setSheet(data as CheckedSheet);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The file couldn't be checked. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  const all = sheet ? sheet.tabs.flatMap((tab) => tab.rows.map((row) => ({ tab, row }))) : [];
  const toImport = all.filter(({ tab, row }) => willImport(row, choices[key(tab, row)]));
  const counts = {
    ready: all.filter(({ row }) => !row.errors.length && !row.existing).length,
    fix: all.filter(({ row }) => row.errors.length).length,
    existing: all.filter(({ row }) => !row.errors.length && row.existing).length,
  };

  async function runImport() {
    if (!sheet) return;
    const out: Record<string, ImportedRow> = {};
    setProgress({ done: 0, total: toImport.length });
    try {
      for (const tab of sheet.tabs) {
        const rows = tab.rows.filter((row) => willImport(row, choices[key(tab, row)]));
        for (let i = 0; i < rows.length; i += BATCH) {
          const batch = rows.slice(i, i + BATCH);
          const res = await fetch("/api/admin/import/sheet/items", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              collection: tab.collection,
              items: batch.map((row) => ({ row: row.row, raw: row.raw, update: choices[key(tab, row)] === "update" ? row.existing?.id : undefined })),
            }),
          });
          const data = await res.json().catch(() => null);
          if (!res.ok) throw new Error(data?.error || "The import stopped. Please try again.");
          for (const r of data.results as ImportedRow[]) out[`${tab.collection}:${r.row}`] = r;
          setProgress((p) => p && { ...p, done: p.done + batch.length });
        }
      }
    } catch (err) {
      setError(`${err instanceof Error ? err.message : "The import stopped."} The rows before this were saved; uploading the same file again skips them.`);
    }
    setResults(out);
    setProgress(null);
    refresh();
    const added = Object.values(out).filter((r) => r.status === "added").length;
    const updated = Object.values(out).filter((r) => r.status === "updated").length;
    if (added || updated) toast([added && `${plural(added, "item")} added as drafts`, updated && `${updated} updated`].filter(Boolean).join(", "));
  }

  // ---------- Choosing a file

  if (!sheet) {
    return (
      <div className="space-y-3">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files[0];
            if (file && !checking) check(file);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors",
            dragging ? "border-accent bg-accent/8" : "border-ink/15 bg-surface hover:border-accent/60 hover:bg-accent/5",
            checking && "pointer-events-none opacity-80"
          )}
        >
          <input
            ref={input}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="sr-only"
            disabled={checking}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) check(file);
            }}
          />
          {checking ? (
            <>
              <Loader2 className="size-6 animate-spin text-accent" />
              <span className="text-sm font-medium">Checking {fileName}…</span>
              <span className="text-xs text-muted">Reading every row and opening each picture link. This can take a minute on a long sheet.</span>
            </>
          ) : (
            <>
              <Upload className="size-6 text-accent" />
              <span className="text-sm font-medium">Choose the filled-in sheet, or drop it here</span>
              <span className="text-xs text-muted">An .xlsx file. Nothing is saved until you&rsquo;ve seen the check.</span>
            </>
          )}
        </label>
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    );
  }

  // ---------- After importing

  if (results) {
    const list = Object.values(results);
    const n = (s: ImportedRow["status"]) => list.filter((r) => r.status === s).length;
    const problems = sheet.tabs.flatMap((tab) =>
      tab.rows
        .map((row) => ({ tab, row, result: results[key(tab, row)] }))
        .filter(({ result }) => result && (result.status === "failed" || result.status === "skipped" || result.warnings.length))
    );
    const touched = sheet.tabs.filter((tab) => tab.rows.some((row) => ["added", "updated"].includes(results[key(tab, row)]?.status ?? "")));
    return (
      <div className="space-y-4">
        {error && <Notice tone="error">{error}</Notice>}
        <Notice tone={n("failed") ? "warning" : "success"}>
          <p className="font-medium">
            {[
              n("added") && `${plural(n("added"), "item")} added as drafts`,
              n("updated") && `${n("updated")} updated`,
              n("skipped") && `${n("skipped")} skipped`,
              n("failed") && `${n("failed")} couldn't be saved`,
            ]
              .filter(Boolean)
              .join(" · ") || "Nothing was imported."}
          </p>
          {n("added") > 0 && <p className="mt-1">Check each one and switch it to Live when it&rsquo;s ready; drafts don&rsquo;t show on the site.</p>}
        </Notice>
        {touched.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {touched.map((tab) => (
              <Button key={tab.collection} asChild variant="outline" size="sm">
                <Link href={`/admin/${tab.collection}`}>
                  Open {tab.name}
                  <ArrowRight />
                </Link>
              </Button>
            ))}
          </div>
        )}
        {problems.length > 0 && (
          <ul className="divide-y divide-ink/10 overflow-hidden rounded-lg border border-ink/10 bg-surface text-sm">
            {problems.map(({ tab, row, result }) => (
              <li key={key(tab, row)} className="px-4 py-3">
                <p className="flex items-baseline gap-2">
                  <span className="font-mono text-[0.65rem] whitespace-nowrap text-muted">
                    {tab.name} · row {row.row}
                  </span>
                  <span className="min-w-0 truncate font-medium">{row.label || "(no title)"}</span>
                </p>
                {result.message && <p className={cn("mt-1", result.status === "failed" ? "text-red-700 dark:text-red-300" : "text-muted")}>{result.message}</p>}
                {result.warnings.map((w) => (
                  <p key={w} className="mt-1 text-amber-800 dark:text-amber-300">
                    {w}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        )}
        <Button type="button" variant="outline" onClick={reset}>
          <RotateCcw />
          Upload another file
        </Button>
      </div>
    );
  }

  // ---------- The check

  const importing = progress !== null;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
          <FileSpreadsheet className="size-4 shrink-0 text-accent" />
          <span className="truncate">{fileName}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="size-4" /> {counts.ready} ready
        </span>
        {counts.fix > 0 && (
          <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-300">
            <XCircle className="size-4" /> {counts.fix} need fixing
          </span>
        )}
        {counts.existing > 0 && (
          <span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300">
            <AlertTriangle className="size-4" /> {counts.existing} already in the admin
          </span>
        )}
      </div>

      {sheet.ignored.length > 0 && (
        <Notice>
          Not read: the tab{sheet.ignored.length > 1 ? "s" : ""} {sheet.ignored.map((t) => `“${t}”`).join(", ")}, which {sheet.ignored.length > 1 ? "aren't" : "isn't"} part of the template.
        </Notice>
      )}
      {all.length === 0 && !sheet.tabs.some((t) => t.error) && (
        <Notice tone="warning">The sheet has no rows to import yet. Write your items from row 4 of each tab.</Notice>
      )}
      {counts.fix > 0 && <Notice tone="warning">Rows that need fixing are left out. Fix them in the sheet and upload it again later: rows already imported are skipped then.</Notice>}

      {sheet.tabs
        .filter((tab) => tab.rows.length || tab.error)
        .map((tab) => (
          <section key={tab.collection} className="overflow-hidden rounded-lg border border-ink/10 bg-surface">
            <h3 className="flex items-center justify-between gap-3 bg-ink/[0.04] px-4 py-2.5 font-mono text-[0.65rem] tracking-[0.15em] text-muted uppercase">
              <span>{tab.name}</span>
              <span>{plural(tab.rows.length, "row")}</span>
            </h3>
            {tab.error && <Notice tone="error" className="m-3">{tab.error}</Notice>}
            <ul className="divide-y divide-ink/10">
              {tab.rows.map((row) => {
                const k = key(tab, row);
                const bad = row.errors.length > 0;
                return (
                  <li key={k} className="px-4 py-3 text-sm">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="w-12 shrink-0 font-mono text-[0.65rem] text-muted">row {row.row}</span>
                      <span className={cn("min-w-0 flex-1 basis-40 font-medium", bad && "text-muted")}>{row.label || "(no title)"}</span>
                      {bad ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-300">
                          <XCircle className="size-3.5" /> Needs fixing
                        </span>
                      ) : row.existing ? (
                        <span className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                          <span className="text-xs whitespace-nowrap text-muted">Already in the admin</span>
                          <StatusStamp published={row.existing.published} />
                          <select
                            aria-label={`What to do with row ${row.row}, already in the admin`}
                            value={choices[k] ?? "skip"}
                            disabled={importing}
                            onChange={(e) => setChoices((c) => ({ ...c, [k]: e.target.value as Choice }))}
                            className={cn(inputBase, "h-8 w-auto min-w-44 flex-1 cursor-pointer py-0 pr-7 text-xs sm:flex-none")}
                          >
                            <option value="skip">Skip it</option>
                            <option value="update">Update it from the sheet</option>
                          </select>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="size-3.5" /> Ready
                        </span>
                      )}
                    </div>
                    {(row.errors.length > 0 || row.warnings.length > 0) && (
                      <ul className="mt-1.5 space-y-1 pl-0 sm:pl-[3.75rem]">
                        {row.errors.map((e) => (
                          <li key={e} className="text-red-700 dark:text-red-300">
                            {e}
                          </li>
                        ))}
                        {row.warnings.map((w) => (
                          <li key={w} className="text-amber-800 dark:text-amber-300">
                            {w}
                          </li>
                        ))}
                      </ul>
                    )}
                    {row.existing && choices[k] === "update" && (
                      <p className="mt-1.5 text-xs text-muted sm:pl-[3.75rem]">
                        The filled-in cells replace what&rsquo;s in “{row.existing.label}”; empty cells keep what&rsquo;s there.
                        {row.existing.published && " It stays Live, so the changes show on the site."}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

      {error && <Notice tone="error">{error}</Notice>}

      {importing ? (
        <div role="status" className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Loader2 className="size-4 animate-spin text-accent" />
            Importing {progress.done} of {progress.total}… copying pictures as it goes
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-ink/10">
            <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${(progress.done / Math.max(progress.total, 1)) * 100}%` }} />
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={runImport} disabled={toImport.length === 0}>
            <Upload />
            {toImport.length ? `Import ${plural(toImport.length, "item")}` : "Nothing to import"}
          </Button>
          <Button type="button" variant="ghost" onClick={reset}>
            Choose a different file
          </Button>
          {toImport.length > 0 && <span className="text-xs text-muted">New items arrive as drafts.</span>}
        </div>
      )}
    </div>
  );
}
