// Builds the blank content spreadsheet (.xlsx) from the tabs in content-sheet.ts:
// a "Start here" tab with instructions, then one tab per section with its
// headings, a line of help per column, an example row and dropdowns.
import ExcelJS from "exceljs";
import { CONTENT_TABS, FIRST_DATA_ROW, SHEET_VERSION, type Column } from "@/lib/content-sheet";

// The site's colours, as Excel ARGB.
const NAVY = "FF2C3E6B";
const TERRACOTTA = "FFC47344";
const PAPER = "FFFBF7EF";
const CREAM = "FFF5F0E8";
const GREY = "FF7A7268";
const INK = "FF23201C";

/** Rows that get dropdowns and checks: enough for any one upload. */
const LAST_ROW = 1000;

const fill = (argb: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", fgColor: { argb } });

function columnLetter(n: number) {
  let s = "";
  for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

/** The dropdown or check for a column, if it has one. */
function validation(col: Column): ExcelJS.DataValidation | null {
  const common = { allowBlank: !col.required, showErrorMessage: true, errorStyle: "stop" as const };
  switch (col.kind) {
    case "choice":
      return {
        ...common,
        type: "list",
        formulae: [`"${col.choices!.map((c) => c.label).join(",")}"`],
        errorTitle: col.header,
        error: "Pick one of the options from the list.",
      };
    case "year":
      return { ...common, type: "whole", operator: "between", formulae: [1900, 2100], errorTitle: "Year", error: "Type a year, like 2024." };
    case "rating":
      return { ...common, type: "whole", operator: "between", formulae: [1, 5], errorTitle: "Rating", error: "Type a number from 1 to 5." };
    case "number":
      return { ...common, type: "whole", operator: "greaterThanOrEqual", formulae: [0], errorTitle: col.header, error: "Type a whole number, like 12000." };
    case "date":
      return {
        ...common,
        type: "date",
        operator: "greaterThan",
        formulae: [new Date(Date.UTC(1950, 0, 1))],
        errorTitle: "Date",
        error: "Type a date, like 15-03-2025.",
      };
    default:
      return null;
  }
}

function addStartHere(wb: ExcelJS.Workbook) {
  const ws = wb.addWorksheet("Start here", { properties: { tabColor: { argb: TERRACOTTA } }, views: [{ showGridLines: false }] });
  ws.columns = [{ width: 4 }, { width: 30 }, { width: 70 }];

  const title = ws.addRow(["", "1000brains · content sheet"]);
  title.getCell(2).font = { name: "Georgia", size: 20, bold: true, color: { argb: NAVY } };
  title.height = 34;
  const sub = ws.addRow(["", "Write many films, projects, talks, papers, courses and testimonials here, then upload this file in the admin."]);
  sub.getCell(2).font = { italic: true, color: { argb: GREY } };
  ws.addRow([]);

  const heading = (text: string) => {
    const row = ws.addRow(["", text]);
    row.getCell(2).font = { bold: true, size: 13, color: { argb: TERRACOTTA } };
    row.height = 22;
  };
  const line = (a: string, b = "") => {
    const row = ws.addRow(["", a, b]);
    row.getCell(2).font = { bold: !!b, color: { argb: INK } };
    row.getCell(2).alignment = { vertical: "top", wrapText: true };
    row.getCell(3).alignment = { vertical: "top", wrapText: true };
    if (!b) ws.mergeCells(row.number, 2, row.number, 3);
    const chars = (b || a).length;
    row.height = Math.max(18, Math.ceil(chars / (b ? 75 : 105)) * 16);
  };

  heading("How to fill it in");
  line("1.  Each tab at the bottom is one section of the website. One row is one item: one film, one talk, one paper.");
  line(`2.  Start writing on row ${FIRST_DATA_ROW}. Row 2 explains each column and row 3 is an example in grey. The example is skipped when you upload, so you can leave it.`);
  line("3.  Headings with * must be filled in. Leave any other cell empty if you don't have it.");
  line("4.  Where a cell has a dropdown arrow (type of film, platform, kind of talk…), pick from the list.");
  line("5.  Several values in one cell (authors, tools, tags, awards): separate them with ;   e.g.  Blender; Photoshop");
  line("6.  Dates: type them like 15-03-2025. Only the month and year show on the site.");
  line("7.  Leave a tab empty if you have nothing for it. Please don't rename the tabs or change the headings.");
  ws.addRow([]);

  heading("Pictures");
  line("Paste a link to each picture. The picture is copied to the website when you upload, so the site keeps working even if the link stops working later.");
  line("Links that work", "A link that opens just the picture (often ending in .jpg or .png), a picture from the old WordPress site, or a Google Drive file shared as \"Anyone with the link\".");
  line("Links that don't work", "Google Photos albums, private Drive files, and pages that only show the picture inside them (Facebook, Instagram, LinkedIn).");
  line("Several pictures", "For Projects, put one link per line in the same cell: press Alt+Enter (Option+Enter on a Mac) between them. The first one is the cover.");
  ws.addRow([]);

  heading("When you're done");
  line("Open the admin → Import → Spreadsheet, and upload this file. You'll see a check of every row before anything is saved.");
  line("Everything arrives as a draft: nothing shows on the website until you check it in the admin and switch it to Live.");
  line("An item whose title is already in the admin isn't added twice; the check shows it so you can decide.");
  ws.addRow([]);

  heading("The tabs");
  for (const tab of CONTENT_TABS) line(tab.name, `Shows on the site under ${tab.where}.`);
}

function addTab(wb: ExcelJS.Workbook, tab: (typeof CONTENT_TABS)[number]) {
  const ws = wb.addWorksheet(tab.name, {
    properties: { tabColor: { argb: NAVY } },
    views: [{ state: "frozen", ySplit: FIRST_DATA_ROW - 1, xSplit: 1 }],
  });
  ws.columns = tab.columns.map((c) => ({ key: c.key, width: c.width }));

  const headings = ws.getRow(1);
  const hints = ws.getRow(2);
  const example = ws.getRow(3);
  tab.columns.forEach((col, i) => {
    const h = headings.getCell(i + 1);
    h.value = col.required ? `${col.header} *` : col.header;
    h.font = { bold: true, color: { argb: "FFFFFFFF" } };
    h.fill = fill(col.required ? TERRACOTTA : NAVY);
    h.alignment = { vertical: "middle", wrapText: true };

    const help = hints.getCell(i + 1);
    help.value = col.hint || (col.required ? "Required." : "");
    help.font = { italic: true, size: 9, color: { argb: GREY } };
    help.fill = fill(CREAM);
    help.alignment = { vertical: "top", wrapText: true };

    const ex = example.getCell(i + 1);
    ex.value = col.example;
    ex.font = { italic: true, color: { argb: GREY } };
    ex.fill = fill(PAPER);
    ex.alignment = { vertical: "top", wrapText: true };
    if (col.kind === "date") ex.numFmt = "dd-mm-yyyy";

    // Format, wrap and check the rows the person fills in.
    const letter = columnLetter(i + 1);
    const rule = validation(col);
    const wrap = col.kind === "long" || col.kind === "images" || col.kind === "list";
    for (let r = FIRST_DATA_ROW; r <= LAST_ROW; r++) {
      const cell = ws.getCell(`${letter}${r}`);
      if (rule) cell.dataValidation = rule;
      if (col.kind === "date") cell.numFmt = "dd-mm-yyyy";
      if (wrap) cell.alignment = { vertical: "top", wrapText: true };
    }
  });
  headings.height = 30;
  hints.height = 54;
  example.height = Math.max(30, ...tab.columns.map((c) => (String(c.example).split("\n").length + (c.kind === "long" ? 1 : 0)) * 15));
  // A line under the example, between it and the person's rows.
  example.eachCell({ includeEmpty: true }, (cell) => {
    cell.border = { bottom: { style: "medium", color: { argb: TERRACOTTA } } };
  });
}

/** The blank content spreadsheet, as .xlsx bytes. */
export async function buildContentTemplate() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "1000brains";
  wb.created = new Date();
  // Lets the importer recognise the file and its version.
  wb.keywords = `1000brains-content-sheet v${SHEET_VERSION}`;

  addStartHere(wb);
  for (const tab of CONTENT_TABS) addTab(wb, tab);
  wb.views = [{ activeTab: 0, x: 0, y: 0, width: 20000, height: 12000, firstSheet: 0, visibility: "visible" }];

  return Buffer.from(await wb.xlsx.writeBuffer());
}
