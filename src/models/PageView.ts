import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";

/**
 * One page view on the public site, for Admin → Analytics. Recorded by
 * /api/track without cookies: `visitor` is a one-way code that changes every
 * day, so a person can be counted once a day but never followed or identified.
 */
export interface IPageView {
  at: Date;
  /** The day in India time, "YYYY-MM-DD", for daily counts. */
  day: string;
  path: string;
  visitor: string;
  /** The first page of a visit (opened from outside the site, not clicked to from another page). */
  entry: boolean;
  /** Where the visit came from, e.g. "Google", "LinkedIn", "Direct"; only on entries. */
  source?: string;
  device: string;
  browser: string;
  os: string;
  /** ISO country code, e.g. "IN". */
  country?: string;
}

/** Views older than this delete themselves. */
const KEEP_DAYS = 400;

// Visits on localhost and preview deployments go to their own collection, so
// testing never mixes into the real numbers even though the database is shared.
const PRODUCTION = process.env.VERCEL_ENV === "production";

const PageViewSchema = new Schema<IPageView>(
  {
    at: { type: Date, required: true, expires: (PRODUCTION ? KEEP_DAYS : 30) * 24 * 60 * 60 },
    day: { type: String, required: true, index: true },
    path: { type: String, required: true, maxlength: 300 },
    visitor: { type: String, required: true },
    entry: { type: Boolean, default: false },
    source: { type: String, maxlength: 80 },
    device: { type: String, required: true },
    browser: { type: String, required: true },
    os: { type: String, required: true },
    country: { type: String, maxlength: 2 },
  },
  { collection: PRODUCTION ? "pageviews" : "pageviews_dev", versionKey: false }
);

export const PageView = defineModel<IPageView>("PageView", PageViewSchema);
export default PageView;
