"use client";

// Admin → Analytics: who visits the site, which pages they read, where they
// came from and what they use. Counted by the site itself (see /api/track),
// without cookies.
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, BarChart3, ExternalLink, Info, Minus, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/admin/kit/feedback";
import { AdminPageHeader, EmptyNote, Panel } from "@/components/admin/kit/layout";
import { Bone, Loading } from "@/components/admin/kit/skeletons";

const RANGES = [
  { id: "today", label: "Today", previous: "yesterday" },
  { id: "7d", label: "7 days", previous: "the 7 days before" },
  { id: "30d", label: "30 days", previous: "the 30 days before" },
  { id: "90d", label: "90 days", previous: "the 90 days before" },
  { id: "12m", label: "12 months", previous: "the 12 months before" },
] as const;
type RangeId = (typeof RANGES)[number]["id"];

interface Item {
  name: string;
  count: number;
  views?: number;
}
interface Data {
  range: RangeId;
  bucket: "hour" | "day" | "month";
  from: string;
  to: string;
  since: string | null;
  live: number;
  totals: { visitors: number; views: number; visits: number; pagesPerVisit: number };
  previous: { visitors: number; views: number; visits: number };
  series: { key: string; visitors: number; views: number }[];
  pages: Item[];
  sources: Item[];
  devices: Item[];
  browsers: Item[];
  systems: Item[];
  countries: Item[];
}

const num = (n: number) => n.toLocaleString("en-IN");
const dateOf = (key: string) => new Date(`${key}T00:00:00`);
const longDate = (key: string) => dateOf(key).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

/** The label of one bar of the chart. */
function bucketLabel(bucket: Data["bucket"], key: string, long = false) {
  if (bucket === "hour") {
    const clock = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? "AM" : "PM"}`;
    const h = Number(key);
    return long ? `${clock(h)} – ${clock(h + 1)}` : clock(h);
  }
  if (bucket === "month") return dateOf(`${key}-01`).toLocaleDateString("en-IN", { month: long ? "long" : "short", year: long ? "numeric" : undefined });
  return dateOf(key).toLocaleDateString("en-IN", long ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });
}

const PAGE_NAMES: Record<string, string> = {
  "/": "Home",
  "/about": "About",
  "/blog": "Blog",
  "/visual-narrative": "Visual Narrative",
  "/visual-narrative/films": "Visual Narrative · Films",
  "/visual-narrative/design": "Visual Narrative · Design",
  "/visual-narrative/3d": "Visual Narrative · 3D",
  "/visual-narrative/calligraphy": "Visual Narrative · Calligraphy",
  "/edtech-lab": "EdTech Lab",
  "/global-classroom": "Global Classroom",
  "/interdisciplinary": "Interdisciplinary",
};
const KINDS: [RegExp, string][] = [
  [/^\/visual-narrative\/films\//, "Film"],
  [/^\/visual-narrative\/[^/]+\//, "Project"],
  [/^\/edtech-lab\/research\//, "Paper"],
  [/^\/interdisciplinary\/talks\//, "Talk"],
  [/^\/global-classroom\/courses\//, "Course"],
  [/^\/pages\//, "Page"],
];
/** A readable name for a page: "Home", or a film's title from its address. */
function pageName(path: string): { name: string; kind?: string } {
  if (PAGE_NAMES[path]) return { name: PAGE_NAMES[path] };
  const slug = decodeURIComponent(path.split("/").filter(Boolean).pop() ?? path).replace(/-/g, " ");
  return { name: slug.charAt(0).toUpperCase() + slug.slice(1), kind: KINDS.find(([re]) => re.test(path))?.[1] };
}

/** "🇮🇳" for "IN". */
const flag = (code: string) => String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));
let countryNames: Intl.DisplayNames | undefined;
function countryName(code: string) {
  try {
    countryNames ??= new Intl.DisplayNames(["en"], { type: "region" });
    return countryNames.of(code) ?? code;
  } catch {
    return code;
  }
}

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<RangeId>("7d");
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // On the local test site? Read in the browser only; the server never is.
  const local = useSyncExternalStore(
    () => () => {},
    () => ["localhost", "127.0.0.1"].includes(window.location.hostname),
    () => false
  );

  const load = useCallback(
    () =>
      fetch(`/api/admin/analytics?range=${range}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d: Data) => {
          setData(d);
          setError("");
        })
        .catch(() => setError("Could not load the numbers. Check the connection and try again."))
        .finally(() => setLoading(false)),
    [range]
  );

  useEffect(() => {
    load();
    // Keep "on the site now" and today's numbers fresh while the page is open.
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, [load]);

  function choose(next: RangeId) {
    if (next === range) return;
    setLoading(true);
    setRange(next);
  }
  function refresh() {
    setLoading(true);
    load();
  }

  const previousLabel = RANGES.find((r) => r.id === range)!.previous;
  const empty = data && !data.since;

  return (
    <div>
      <AdminPageHeader
        group="Overview"
        title="Analytics"
        description="How many people visit the website, what they read, where they came from and what they use. Counted without cookies; your own visits while signed in are left out."
        actions={
          <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
            <RefreshCw className={cn(loading && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      {local && (
        <Notice tone="warning" className="mb-6">
          You are on the local test site, so these are test numbers only. Real visitors are counted on the live site, at 1000brains.in/admin/analytics.
        </Notice>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Period" className="flex flex-wrap rounded-lg border border-border bg-surface p-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={range === r.id}
              onClick={() => choose(r.id)}
              className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors", range === r.id ? "bg-ink text-background" : "text-muted hover:text-foreground")}
            >
              {r.label}
            </button>
          ))}
        </div>
        {data && !empty && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <span className="relative flex size-2.5">
              {data.live > 0 && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60" />}
              <span className={cn("relative inline-flex size-2.5 rounded-full", data.live > 0 ? "bg-emerald-500" : "bg-ink/25")} />
            </span>
            <span>
              <span className="font-semibold text-foreground tabular-nums">{num(data.live)}</span> on the site now
            </span>
          </p>
        )}
      </div>

      {error && (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      )}

      {!data && loading ? (
        <AnalyticsSkeleton />
      ) : empty ? (
        <EmptyNote icon={<BarChart3 className="size-5" />} title="No visits counted yet">
          Counting starts once this version of the website is live. Open the website in another browser (not signed in here), then come back and press Refresh.
        </EmptyNote>
      ) : data ? (
        <div className={cn("space-y-6 transition-opacity", loading && "opacity-60")}>
          {/* The four numbers */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            <Stat label="Visitors" value={data.totals.visitors} previous={data.previous.visitors} previousLabel={previousLabel} hint="People, each counted once a day" />
            <Stat label="Page views" value={data.totals.views} previous={data.previous.views} previousLabel={previousLabel} hint="Every page opened" />
            <Stat label="Visits" value={data.totals.visits} previous={data.previous.visits} previousLabel={previousLabel} hint="Arrivals from outside the site" />
            <Stat label="Pages per visit" value={data.totals.pagesPerVisit} decimals={1} hint="How far people read on" />
          </div>

          <Panel
            title={range === "today" ? "Today, hour by hour" : range === "12m" ? "Month by month" : "Day by day"}
            description={
              <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-accent" /> Visitors
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-primary/25 dark:bg-primary/40" /> Page views
                </span>
                <span>
                  {range === "today" ? longDate(data.to) : `${longDate(data.from)} – ${longDate(data.to)}`} · India time
                </span>
              </span>
            }
          >
            <Trend data={data} />
          </Panel>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Panel title="Top pages" description="By visitors; page views alongside.">
              <Breakdown
                items={data.pages}
                unit="visitors"
                render={(item) => {
                  const page = pageName(item.name);
                  return (
                    <Link href={item.name} target="_blank" title={item.name} className="group/link inline-flex max-w-full min-w-0 items-center gap-1.5 text-foreground hover:text-accent">
                      {page.kind && <span className="shrink-0 rounded bg-ink/8 px-1.5 py-px font-mono text-[0.6rem] tracking-wider text-muted uppercase">{page.kind}</span>}
                      <span className="truncate">{page.name}</span>
                      <ExternalLink className="size-3 shrink-0 text-muted opacity-0 group-hover/link:opacity-100" />
                    </Link>
                  );
                }}
                extra={(item) => `${num(item.views ?? 0)} views`}
              />
            </Panel>
            <Panel title="Where they came from" description="How each visit arrived. Direct: a typed address, a bookmark or an app that hides the link.">
              <Breakdown items={data.sources} unit="visits" />
            </Panel>
            <Panel title="Countries">
              <Breakdown
                items={data.countries}
                unit="visitors"
                render={(item) => (
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <span aria-hidden className="text-base leading-none">
                      {flag(item.name)}
                    </span>
                    <span className="truncate">{countryName(item.name)}</span>
                  </span>
                )}
                emptyText="Countries show on the live site only."
              />
            </Panel>
            <Panel title="Devices">
              <Breakdown items={data.devices} unit="visitors" />
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="mb-3 font-mono text-[0.65rem] tracking-[0.2em] text-muted uppercase">Browsers</h3>
                  <Breakdown items={data.browsers} unit="visitors" compact />
                </div>
                <div>
                  <h3 className="mb-3 font-mono text-[0.65rem] tracking-[0.2em] text-muted uppercase">Systems</h3>
                  <Breakdown items={data.systems} unit="visitors" compact />
                </div>
              </div>
            </Panel>
          </div>

          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            Counting since {data.since ? longDate(data.since) : "today"}. Search engines, link previews and other bots are left out. Vercel&apos;s own Analytics (in the Vercel dashboard) counts in a
            slightly different way, so its numbers can differ a little.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Stat({ label, value, previous, previousLabel, hint, decimals = 0 }: { label: string; value: number; previous?: number; previousLabel?: string; hint: string; decimals?: number }) {
  let change: React.ReactNode = null;
  if (previous !== undefined) {
    const diff = previous ? Math.round(((value - previous) / previous) * 100) : value ? null : 0;
    const Icon = diff === null || diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
    change = (
      <p
        title={`Compared with ${previousLabel} (${num(previous)})`}
        className={cn(
          "mt-3 inline-flex items-center gap-0.5 text-xs font-medium",
          diff === null || diff > 0 ? "text-emerald-700 dark:text-emerald-400" : diff < 0 ? "text-red-600 dark:text-red-400" : "text-muted"
        )}
      >
        <Icon className="size-3.5" />
        {diff === null ? "New" : `${diff > 0 ? "+" : ""}${diff}%`}
        <span className="ml-1 font-normal text-muted">vs {previousLabel}</span>
      </p>
    );
  }
  return (
    <div className="relative rounded-xl border border-ink/10 bg-paper p-4 shadow-[0_8px_24px_var(--shadow-color)] sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-heading text-3xl leading-none font-bold text-heading tabular-nums sm:text-4xl">
        {decimals ? value.toFixed(decimals) : num(value)}
      </p>
      {change ?? <p className="mt-3 text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** Bars per hour, day or month: visitors in front of page views. */
function Trend({ data }: { data: Data }) {
  const { series, bucket } = data;
  const max = Math.max(1, ...series.map((s) => s.views));
  // Label every bar when there are few, otherwise about eight evenly spaced.
  const every = series.length <= 12 ? 1 : Math.ceil(series.length / 8);
  return (
    <div>
      <div className="relative mr-9 flex h-56 items-end gap-[2px] border-b border-ink/15 sm:gap-1">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <span key={f} aria-hidden className="pointer-events-none absolute inset-x-0 border-t border-dashed border-ink/10" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2 left-full pl-2 font-mono text-[0.6rem] text-muted">{num(Math.round(max * f))}</span>
          </span>
        ))}
        {series.map((s) => (
          <div key={s.key} className="group relative flex h-full flex-1 items-end justify-center" tabIndex={0} aria-label={`${bucketLabel(bucket, s.key, true)}: ${s.visitors} visitors, ${s.views} page views`}>
            <div className="absolute bottom-0 w-full rounded-t-sm bg-primary/20 transition-colors group-hover:bg-primary/30 dark:bg-primary/35" style={{ height: `${(s.views / max) * 100}%` }} />
            <div className="relative w-[55%] rounded-t-sm bg-accent transition-colors group-hover:bg-accent-dark" style={{ height: `${(s.visitors / max) * 100}%` }} />
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-max -translate-x-1/2 rounded-md bg-ink px-2.5 py-1.5 text-xs text-background shadow-lg group-hover:block group-focus:block">
              <p className="font-medium">{bucketLabel(bucket, s.key, true)}</p>
              <p className="tabular-nums">
                {num(s.visitors)} visitor{s.visitors === 1 ? "" : "s"} · {num(s.views)} view{s.views === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 mr-9 flex gap-[2px] sm:gap-1">
        {series.map((s, i) => (
          <span key={s.key} className="flex-1 overflow-visible text-center font-mono text-[0.6rem] whitespace-nowrap text-muted">
            {i % every === 0 ? bucketLabel(bucket, s.key) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A ranked list with a bar behind each row showing its share. */
function Breakdown({
  items,
  unit,
  render,
  extra,
  compact = false,
  emptyText = "Nothing in this period.",
}: {
  items: Item[];
  unit: string;
  render?: (item: Item) => React.ReactNode;
  extra?: (item: Item) => string;
  compact?: boolean;
  emptyText?: string;
}) {
  if (!items.length) return <p className="text-sm text-muted italic">{emptyText}</p>;
  const total = items.reduce((n, i) => n + i.count, 0);
  const max = items[0].count || 1;
  return (
    <ul className={cn("space-y-1.5", compact && "space-y-1")}>
      {items.map((item) => (
        <li key={item.name} className={cn("relative flex items-center justify-between gap-3 overflow-hidden rounded-md px-2.5", compact ? "py-1 text-[0.8rem]" : "py-1.5 text-sm")}>
          <span aria-hidden className="absolute inset-y-0 left-0 rounded-md bg-accent/12 dark:bg-accent/18" style={{ width: `${(item.count / max) * 100}%` }} />
          <span className="relative min-w-0 truncate">{render ? render(item) : item.name}</span>
          <span className="relative flex shrink-0 items-baseline gap-2 tabular-nums">
            {extra && <span className="hidden text-xs text-muted sm:inline">{extra(item)}</span>}
            <span className="font-medium" title={`${num(item.count)} ${unit}`}>
              {num(item.count)}
            </span>
            <span className="w-9 text-right text-xs text-muted">{Math.round((item.count / total) * 100)}%</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function AnalyticsSkeleton() {
  return (
    <Loading label="Loading the numbers…" className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl border border-ink/10 bg-paper p-4 sm:p-5">
            <Bone className="h-3.5 w-20" />
            <Bone className="mt-3 h-9 w-24" />
            <Bone className="mt-3 h-3 w-32" />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-ink/10 bg-paper p-5 md:p-7">
        <Bone className="h-5 w-32" />
        <Bone className="mt-6 h-56 w-full" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-2 rounded-xl border border-ink/10 bg-paper p-5 md:p-7">
            <Bone className="mb-4 h-5 w-28" />
            {[0, 1, 2, 3].map((j) => (
              <Bone key={j} className="h-7 w-full" />
            ))}
          </div>
        ))}
      </div>
    </Loading>
  );
}
