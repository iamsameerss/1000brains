import { NextRequest, NextResponse } from "next/server";
import type { PipelineStage } from "mongoose";
import connectDB from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import PageView from "@/models/PageView";
import { ANALYTICS_TIME_ZONE, dayKey } from "@/lib/visit";

// GET /api/admin/analytics?range=7d — Visitor numbers for Admin → Analytics (admin only).
//
// "Visitors" are counted once per day each (the visitor code changes daily,
// so the same person on two days counts twice), the same as other
// cookieless analytics. A "visit" starts when a page is opened from outside
// the site.

const RANGES = {
  today: { days: 1, bucket: "hour" },
  "7d": { days: 7, bucket: "day" },
  "30d": { days: 30, bucket: "day" },
  "90d": { days: 90, bucket: "day" },
  "12m": { days: 365, bucket: "month" },
} as const;
type Range = keyof typeof RANGES;

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => dayKey(new Date(Date.now() - n * DAY_MS));

/** Every bucket in the range, oldest first, so days without visits show as zero. */
function bucketKeys(range: Range, from: string, to: string): string[] {
  const { bucket, days } = RANGES[range];
  if (bucket === "hour") return Array.from({ length: 24 }, (_, h) => String(h));
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = daysAgo(i);
    if (key < from || key > to) continue;
    const k = bucket === "month" ? key.slice(0, 7) : key;
    if (keys[keys.length - 1] !== k) keys.push(k);
  }
  return keys;
}

interface Row {
  _id: string | null;
  n: number;
}
const rows = (list: Row[] | undefined) => (list ?? []).filter((r) => r._id).map((r) => ({ name: String(r._id), count: r.n }));

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const asked = request.nextUrl.searchParams.get("range") ?? "7d";
  const range: Range = asked in RANGES ? (asked as Range) : "7d";
  const { days, bucket } = RANGES[range];
  const to = daysAgo(0);
  const from = daysAgo(days - 1);
  const prevTo = daysAgo(days);
  const prevFrom = daysAgo(days * 2 - 1);

  const inRange = { day: { $gte: from, $lte: to } };
  // One row per visitor per day.
  const perVisitorDay: PipelineStage = {
    $group: {
      _id: { d: "$day", v: "$visitor" },
      views: { $sum: 1 },
      device: { $first: "$device" },
      browser: { $first: "$browser" },
      os: { $first: "$os" },
      country: { $first: "$country" },
    },
  };
  // The chart's bucket for a page view: its hour today, its month, or its day.
  const bucketOf =
    bucket === "hour"
      ? { $toString: { $hour: { date: "$at", timezone: ANALYTICS_TIME_ZONE } } }
      : bucket === "month"
        ? { $substrCP: ["$day", 0, 7] }
        : "$day";
  const countBy = (field: string, limit = 12): PipelineStage.FacetPipelineStage[] => [
    { $group: { _id: field, n: { $sum: 1 } } },
    { $sort: { n: -1, _id: 1 } },
    { $limit: limit },
  ];

  try {
    await connectDB();
    const [[views], [people], [previous], live, first] = await Promise.all([
      // Page views and visits
      PageView.aggregate([
        { $match: inRange },
        {
          $facet: {
            totals: [{ $group: { _id: null, views: { $sum: 1 }, visits: { $sum: { $cond: ["$entry", 1, 0] } } } }],
            pages: [
              { $group: { _id: "$path", n: { $sum: 1 }, people: { $addToSet: { $concat: ["$day", "|", "$visitor"] } } } },
              { $project: { n: 1, visitors: { $size: "$people" } } },
              { $sort: { visitors: -1, n: -1, _id: 1 } },
              { $limit: 15 },
            ],
            sources: [{ $match: { entry: true } }, ...countBy("$source", 15)],
            // Visitors are counted once per bucket each (and once per day within a month).
            series: [
              { $group: { _id: { b: bucketOf, d: "$day", v: "$visitor" }, views: { $sum: 1 } } },
              { $group: { _id: "$_id.b", visitors: { $sum: 1 }, views: { $sum: "$views" } } },
            ],
          },
        },
      ]),
      // Visitors: the daily chart and what they used
      PageView.aggregate([
        { $match: inRange },
        perVisitorDay,
        {
          $facet: {
            total: [{ $count: "n" }],
            devices: countBy("$device"),
            browsers: countBy("$browser"),
            systems: countBy("$os"),
            countries: countBy("$country", 15),
          },
        },
      ]),
      // The period before, for the change
      PageView.aggregate([
        { $match: { day: { $gte: prevFrom, $lte: prevTo } } },
        {
          $facet: {
            totals: [{ $group: { _id: null, views: { $sum: 1 }, visits: { $sum: { $cond: ["$entry", 1, 0] } } } }],
            visitors: [{ $group: { _id: { d: "$day", v: "$visitor" } } }, { $count: "n" }],
          },
        },
      ]),
      // On the site now: anyone with a page view in the last 30 minutes
      PageView.distinct("visitor", { at: { $gte: new Date(Date.now() - 30 * 60 * 1000) } }),
      PageView.findOne({}, { day: 1 }).sort({ at: 1 }).lean(),
    ]);

    const totals = views.totals[0] ?? { views: 0, visits: 0 };
    const series = new Map<string, { visitors: number; views: number }>(
      (views.series as { _id: string; visitors: number; views: number }[]).map((s) => [s._id, s])
    );
    const visitors: number = people.total[0]?.n ?? 0;
    const prevTotals = previous.totals[0] ?? { views: 0, visits: 0 };

    return NextResponse.json({
      range,
      bucket,
      from,
      to,
      since: first?.day ?? null,
      live: live.length,
      totals: {
        visitors,
        views: totals.views,
        visits: totals.visits,
        pagesPerVisit: totals.visits ? totals.views / totals.visits : 0,
      },
      previous: { visitors: previous.visitors[0]?.n ?? 0, views: prevTotals.views, visits: prevTotals.visits },
      series: bucketKeys(range, from, to).map((key) => ({ key, visitors: series.get(key)?.visitors ?? 0, views: series.get(key)?.views ?? 0 })),
      pages: (views.pages as { _id: string; n: number; visitors: number }[]).map((p) => ({ name: p._id, count: p.visitors, views: p.n })),
      sources: rows(views.sources),
      devices: rows(people.devices),
      browsers: rows(people.browsers),
      systems: rows(people.systems),
      countries: rows(people.countries),
    });
  } catch (error) {
    console.error("[analytics]", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}
