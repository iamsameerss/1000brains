// Reading a filled-in content spreadsheet (see content-sheet.ts) and turning
// its rows into admin items: the cell values are read, checked and converted
// to what each collection stores, picture links are checked and copied to our
// own storage, and rows that match an item already in the admin are found.
import ExcelJS from "exceljs";
import { put } from "@vercel/blob";
import type { Model } from "mongoose";
import { CONTENT_TABS, FIRST_DATA_ROW, type Column, type RawRow, type Tab } from "@/lib/content-sheet";
import { plainText } from "@/lib/text";
import Film from "@/models/Film";
import Project from "@/models/Project";
import Talk from "@/models/Talk";
import Research from "@/models/Research";
import Course from "@/models/Course";
import Testimonial from "@/models/Testimonial";

export type Collection = Tab["collection"];

export const MAX_ROWS_PER_TAB = 500;

type AnyModel = Model<Record<string, unknown>>;

export const MODELS: Record<Collection, AnyModel> = {
  films: Film as unknown as AnyModel,
  projects: Project as unknown as AnyModel,
  talks: Talk as unknown as AnyModel,
  research: Research as unknown as AnyModel,
  courses: Course as unknown as AnyModel,
  testimonials: Testimonial as unknown as AnyModel,
};

export const tabFor = (collection: string) => CONTENT_TABS.find((t) => t.collection === collection);

// ---------------------------------------------------------------- reading

/** A cell's value as plain JSON. */
function cellValue(cell: ExcelJS.Cell, col: Column): string | number | null {
  let v: unknown = cell.value;
  if (v && typeof v === "object" && !(v instanceof Date)) {
    const o = v as { richText?: { text: string }[]; text?: unknown; hyperlink?: string; result?: unknown; error?: unknown };
    if (o.error) return null;
    if (o.richText) v = o.richText.map((r) => r.text).join("");
    else if (o.hyperlink) v = col.kind === "link" || col.kind === "image" || col.kind === "images" ? o.hyperlink : String(o.text ?? o.hyperlink);
    else if ("result" in o) v = o.result;
    else if ("text" in o) v = o.text;
  }
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return v ? "Yes" : "No";
  const s = String(v).replace(/\r\n?/g, "\n").trim();
  return s === "" ? null : s;
}

const headerKey = (s: unknown) =>
  String(s ?? "")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

export interface SheetTab {
  tab: Tab;
  rows: { row: number; raw: RawRow }[];
  error?: string;
}

/** The tabs of a filled-in sheet, with their non-empty rows. */
export async function readSheet(data: ArrayBuffer): Promise<{ tabs: SheetTab[]; ignored: string[] }> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(data);

  const tabs: SheetTab[] = [];
  const ignored: string[] = [];
  wb.eachSheet((ws) => {
    const tab = CONTENT_TABS.find((t) => t.name.toLowerCase() === ws.name.trim().toLowerCase());
    if (!tab) {
      if (ws.name.trim().toLowerCase() !== "start here") ignored.push(ws.name);
      return;
    }

    // Columns are found by their heading, so moving them around is fine.
    const at = new Map<string, number>();
    ws.getRow(1).eachCell((cell, n) => at.set(headerKey(cell.value), n));
    const missing = tab.columns.filter((c) => c.required && !at.has(headerKey(c.header)));
    if (missing.length) {
      tabs.push({ tab, rows: [], error: `Missing the column${missing.length > 1 ? "s" : ""} ${missing.map((c) => `“${c.header}”`).join(", ")}. Please keep the template's headings.` });
      return;
    }

    const rows: SheetTab["rows"] = [];
    for (let r = FIRST_DATA_ROW; r <= ws.rowCount; r++) {
      const row = ws.getRow(r);
      const raw: RawRow = {};
      let empty = true;
      for (const col of tab.columns) {
        const n = at.get(headerKey(col.header));
        const value = n ? cellValue(row.getCell(n), col) : null;
        raw[col.key] = value;
        if (value !== null) empty = false;
      }
      if (empty) continue;
      if (rows.length >= MAX_ROWS_PER_TAB) {
        tabs.push({ tab, rows, error: `Only the first ${MAX_ROWS_PER_TAB} rows are read. Split the rest into another file.` });
        return;
      }
      rows.push({ row: r, raw });
    }
    tabs.push({ tab, rows });
  });
  return { tabs, ignored };
}

// ---------------------------------------------------------------- checking

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Plain text from a cell as the HTML the editor stores: blank lines make paragraphs. */
function textToHtml(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** Links that point at a page rather than the file, made into direct links. */
export function directImageUrl(url: string) {
  const drive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/);
  if (drive) return `https://drive.google.com/uc?export=download&id=${drive[1]}`;
  if (/^https:\/\/www\.dropbox\.com\//.test(url)) return url.replace(/([?&])dl=0\b/, "$1raw=1").replace(/^([^?]*)$/, "$1?raw=1");
  return url;
}

function toUrl(value: string): string | null {
  let s = value.trim();
  if (!/^https?:\/\//i.test(s)) {
    if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(s)) s = `https://${s}`;
    else return null;
  }
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Dates as Excel stores them, or typed as 15-03-2025, 2025-03-15, March 2025… */
function toDate(value: string | number): Date | null {
  if (typeof value === "number") {
    // An Excel day number, when the cell isn't formatted as a date.
    if (value > 20000 && value < 80000) return new Date(Math.round((value - 25569) * 86400000));
    return null;
  }
  const s = value.trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return new Date(s);
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (m) return utc(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})$/); // day first, as written in India
  if (m) return utc(+m[3], +m[2], +m[1]);
  m = s.match(/^(?:(\d{1,2})(?:st|nd|rd|th)?[ -])?([a-z]{3,})\.?[ -,]+(?:(\d{1,2})(?:st|nd|rd|th)?,? )?(\d{4})$/i);
  if (m) {
    const month = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase());
    if (month >= 0) return utc(+m[4], month + 1, +(m[1] || m[3] || 1));
  }
  return null;
}

function utc(y: number, mo: number, d: number) {
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 1950 || y > 2100) return null;
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCMonth() === mo - 1 ? date : null;
}

const toWhole = (value: string | number) => {
  const n = typeof value === "number" ? value : Number(String(value).replace(/[,\s]/g, ""));
  return Number.isFinite(n) && Number.isInteger(n) ? n : null;
};

const splitList = (s: string) =>
  s
    .split(/[;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);

export interface CheckedRow {
  /** The fields to save, as the collection stores them. */
  data: Record<string, unknown>;
  /** The row can't be imported until these are fixed. */
  errors: string[];
  /** The row can be imported, but these are worth knowing. */
  warnings: string[];
  /** Picture links in the row, after conversion to direct links. */
  images: string[];
}

/** Converts and checks one row's cells. */
export function checkRow(tab: Tab, raw: RawRow): CheckedRow {
  const data: Record<string, unknown> = {};
  const errors: string[] = [];
  const warnings: string[] = [];
  const images: string[] = [];

  for (const col of tab.columns) {
    const value = raw[col.key];
    const name = `“${col.header}”`;
    if (value === null || value === undefined || value === "") {
      if (col.required) errors.push(`${name} is empty.`);
      continue;
    }
    const text = String(value).trim();
    switch (col.kind) {
      case "text":
        data[col.key] = text.replace(/\s*\n\s*/g, " ");
        break;
      case "long":
        data[col.key] = textToHtml(text);
        break;
      case "list":
        data[col.key] = splitList(text);
        break;
      case "choice": {
        const choice = col.choices!.find((c) => [c.label, c.value].some((x) => x.toLowerCase() === text.toLowerCase()));
        if (choice) data[col.key] = choice.value;
        else errors.push(`${name} is “${text}”; it must be one of: ${col.choices!.map((c) => c.label).join(", ")}.`);
        break;
      }
      case "year": {
        const n = toWhole(value);
        if (n !== null && n >= 1900 && n <= 2100) data[col.key] = n;
        else errors.push(`${name} should be a year, like 2024 (it is “${text}”).`);
        break;
      }
      case "number": {
        const n = toWhole(value);
        if (n !== null && n >= 0) data[col.key] = n;
        else errors.push(`${name} should be a whole number, like 12000 (it is “${text}”).`);
        break;
      }
      case "rating": {
        const n = toWhole(value);
        if (n !== null && n >= 1 && n <= 5) data[col.key] = n;
        else errors.push(`${name} should be 1 to 5 (it is “${text}”).`);
        break;
      }
      case "date": {
        const d = toDate(value);
        if (d) data[col.key] = d.toISOString();
        else errors.push(`${name} should be a date, like 15-03-2025 (it is “${text}”).`);
        break;
      }
      case "link": {
        const url = toUrl(text);
        if (url) data[col.key] = url;
        else errors.push(`${name} isn't a web link (it is “${text.slice(0, 60)}”).`);
        break;
      }
      case "image":
      case "images": {
        const parts = col.kind === "image" ? [text] : text.split(/[\n;]|\s+(?=https?:\/\/)/).map((s) => s.trim()).filter(Boolean);
        const urls: string[] = [];
        for (const part of parts) {
          const url = toUrl(part);
          if (url) urls.push(directImageUrl(url));
          else errors.push(`${name} has something that isn't a link: “${part.slice(0, 60)}”.`);
        }
        if (col.kind === "image" && urls.length > 1) errors.push(`${name} takes one picture link.`);
        images.push(...urls);
        data[col.key] = col.kind === "image" ? urls[0] : urls;
        break;
      }
    }
  }
  return { data, errors, warnings, images };
}

/** The words a row is known by in lists and messages. */
export function rowLabel(tab: Tab, raw: RawRow) {
  if (tab.collection === "testimonials") return [raw.name, raw.content && plainText(String(raw.content), 60)].filter(Boolean).join(": ");
  return String(raw.title ?? "").trim();
}

// ---------------------------------------------------------------- duplicates

const norm = (s: unknown) =>
  plainText(String(s ?? ""), 400)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** What identifies an item: its title, or for a testimonial, who said what. */
export function identity(collection: Collection, item: Record<string, unknown>) {
  if (collection === "testimonials") return `${norm(item.name)}|${norm(item.content).slice(0, 60)}`;
  return norm(item.title);
}

export interface Existing {
  id: string;
  label: string;
  published: boolean;
}

/** The items already in a collection, by identity. */
export async function existingItems(collection: Collection) {
  const docs = (await MODELS[collection].find({}, { title: 1, name: 1, content: 1, published: 1 }).lean()) as Record<string, unknown>[];
  const map = new Map<string, Existing>();
  for (const doc of docs) {
    map.set(identity(collection, doc), {
      id: String(doc._id),
      label: String(doc.title ?? doc.name ?? ""),
      published: doc.published !== false,
    });
  }
  return map;
}

// ---------------------------------------------------------------- pictures

/** Links to our own machine or network, which the server mustn't be sent to. */
function isPrivateHost(host: string) {
  const h = host.replace(/^\[|\]$/g, "").toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^(127|10|0)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  if (h === "::1" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80")) return h.includes(":");
  return false;
}

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const OURS = /\.public\.blob\.vercel-storage\.com$/;

async function fetchImage(url: string, timeoutMs: number): Promise<Response> {
  const u = new URL(url);
  if (isPrivateHost(u.hostname)) throw new Error("this link points to a private address");
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    redirect: "follow",
    headers: { "User-Agent": "Mozilla/5.0 (compatible; 1000brains-import)", Accept: "image/*" },
  });
  if (!res.ok) throw new Error(res.status === 404 ? "nothing is at this link (404)" : res.status === 403 || res.status === 401 ? "the picture isn't public" : `the site answered ${res.status}`);
  const type = res.headers.get("content-type") ?? "";
  if (type.startsWith("image/svg")) {
    res.body?.cancel().catch(() => {});
    throw new Error("SVG drawings can't be imported; use a JPG or PNG");
  }
  if (!type.startsWith("image/")) {
    res.body?.cancel().catch(() => {});
    throw new Error(/drive\.google/.test(url) ? "the Drive file isn't shared as “Anyone with the link”, or isn't a picture" : "the link opens a page, not a picture");
  }
  return res;
}

/** Whether each picture link opens a picture; the reason when it doesn't. */
export async function checkImages(urls: string[]): Promise<Map<string, string | null>> {
  const result = new Map<string, string | null>();
  const queue = [...new Set(urls)];
  const worker = async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      if (OURS.test(new URL(url).hostname)) {
        result.set(url, null);
        continue;
      }
      try {
        const res = await fetchImage(url, 10000);
        res.body?.cancel().catch(() => {});
        result.set(url, null);
      } catch (err) {
        result.set(url, err instanceof Error && err.name !== "TimeoutError" && !/fetch failed/.test(err.message) ? err.message : "the link didn't open");
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return result;
}

/**
 * Copies a picture to our own storage and returns its new link, so the site
 * doesn't depend on the original staying up. Without storage set up (local
 * development) the original link is kept, if it opens. Throws when it doesn't.
 */
export async function copyImage(url: string, name: string): Promise<string> {
  if (OURS.test(new URL(url).hostname)) return url;
  const res = await fetchImage(url, 20000);
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.body?.cancel().catch(() => {});
    return url;
  }
  const length = Number(res.headers.get("content-length") ?? 0);
  if (length > MAX_IMAGE_BYTES) throw new Error("the picture is larger than 15 MB");
  const bytes = await res.arrayBuffer();
  if (bytes.byteLength > MAX_IMAGE_BYTES) throw new Error("the picture is larger than 15 MB");
  const type = res.headers.get("content-type")!.split(";")[0];
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" }[type] ?? "img";
  const safe =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "picture";
  const blob = await put(`imports/${safe}.${ext}`, Buffer.from(bytes), { access: "public", addRandomSuffix: true, contentType: type });
  return blob.url;
}
