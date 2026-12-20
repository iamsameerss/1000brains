// The content spreadsheet: one tab per section of the site, one row per item.
// This file is the single description of its tabs and columns. The template
// download is built from it, and the importer reads filled-in sheets with it,
// so the two can't drift apart.
//
// Each tab has the column headings on row 1, a line explaining each column on
// row 2 and an example on row 3; the person's own rows start on row 4.

export const SHEET_VERSION = 1;
export const FIRST_DATA_ROW = 4;

export interface Choice {
  value: string;
  label: string;
}

export type ColumnKind =
  | "text" // one line
  | "long" // a paragraph or more
  | "list" // several values separated by ";"
  | "choice" // one of `choices`, from a dropdown
  | "year"
  | "date"
  | "number"
  | "rating" // 1 to 5
  | "link"
  | "image" // a link to one picture
  | "images"; // links to several pictures, one per line

export interface Column {
  /** The field it fills in. */
  key: string;
  header: string;
  kind: ColumnKind;
  required?: boolean;
  /** Shown on row 2 of the tab. */
  hint: string;
  /** Row 3 of the tab. */
  example: string | number | Date;
  choices?: Choice[];
  /** Column width, in characters. */
  width: number;
}

export interface Tab {
  /** The admin collection it imports into. */
  collection: "films" | "projects" | "talks" | "research" | "courses" | "testimonials";
  name: string;
  /** Where it shows on the site, for the "Start here" tab. */
  where: string;
  columns: Column[];
}

const LIST_HINT = "Separate them with ;";

export const CONTENT_TABS: Tab[] = [
  {
    collection: "films",
    name: "Films",
    where: "Visual Narrative → Films",
    columns: [
      { key: "title", header: "Title", kind: "text", required: true, width: 30, hint: "The film's name.", example: "Fun with science" },
      {
        key: "subtitle",
        header: "Credit line",
        kind: "text",
        width: 34,
        hint: "One short line under the title: who it was made for or with.",
        example: "Produced by eOutreach project, IIT Bombay",
      },
      {
        key: "category",
        header: "Type of film",
        kind: "choice",
        required: true,
        width: 18,
        hint: "Pick from the list.",
        example: "Educational",
        choices: [
          { value: "documentary", label: "Documentary" },
          { value: "educational", label: "Educational" },
          { value: "short", label: "Short film" },
        ],
      },
      { key: "year", header: "Year", kind: "year", width: 13, hint: "Leave empty if you don't know it.", example: 2019 },
      {
        key: "description",
        header: "Description",
        kind: "long",
        required: true,
        width: 60,
        hint: "What the film is about, and the credits. The first lines show on the card.",
        example: "A series of short films that explain everyday science with simple experiments.\nDirection and animation: Sameer Sahasrabudhe.",
      },
      {
        key: "thumbnail",
        header: "Card picture (link)",
        kind: "image",
        width: 40,
        hint: "A link to a still from the film. Shown on the card.",
        example: "https://example.com/fun-with-science.jpg",
      },
      {
        key: "videoUrl",
        header: "Video link",
        kind: "link",
        width: 40,
        hint: "A YouTube link. It plays on the film's page.",
        example: "https://www.youtube.com/watch?v=abc123",
      },
      {
        key: "awards",
        header: "Awards and festivals",
        kind: "list",
        width: 36,
        hint: `Each shows as a badge. ${LIST_HINT}`,
        example: "1st Prize, Animation; Selected, MIFF 2020",
      },
    ],
  },
  {
    collection: "projects",
    name: "Projects",
    where: "Visual Narrative → Design & Animation, 3D Visualization and Calligraphy",
    columns: [
      { key: "title", header: "Title", kind: "text", required: true, width: 30, hint: "Its name, shown under the picture.", example: "Mauli, Mauli: the Wari on jute" },
      {
        key: "category",
        header: "Type of work",
        kind: "choice",
        required: true,
        width: 22,
        hint: "Pick from the list. Decides the tab it shows under.",
        example: "Design & Animation",
        choices: [
          { value: "design", label: "Design & Animation" },
          { value: "3d-visualization", label: "3D Visualization" },
          { value: "calligraphy", label: "Calligraphy" },
        ],
      },
      {
        key: "description",
        header: "Description",
        kind: "long",
        required: true,
        width: 60,
        hint: "What it is, who it was for and how it was made.",
        example: "A painting inspired by the Wari, the pilgrimage in which lakhs of Warkaris walk from Dehu and Alandi to Pandharpur.",
      },
      { key: "tools", header: "Tools used", kind: "list", width: 28, hint: `Shown in small print. ${LIST_HINT}`, example: "Black ink; Jute" },
      {
        key: "images",
        header: "Picture links",
        kind: "images",
        width: 44,
        hint: "One link per line (Alt+Enter in Excel). The first is the cover.",
        example: "https://example.com/wari-1.jpg\nhttps://example.com/wari-2.jpg",
      },
    ],
  },
  {
    collection: "talks",
    name: "Talks",
    where: "Interdisciplinary → Talks",
    columns: [
      { key: "title", header: "Title of the talk", kind: "text", required: true, width: 34, hint: "As it was announced.", example: "AI in education" },
      {
        key: "type",
        header: "Kind of talk",
        kind: "choice",
        required: true,
        width: 16,
        hint: "Pick from the list. Shown as a stamp.",
        example: "Keynote",
        choices: [
          { value: "keynote", label: "Keynote" },
          { value: "workshop", label: "Workshop" },
          { value: "panel", label: "Panel" },
          { value: "guest-lecture", label: "Guest lecture" },
        ],
      },
      {
        key: "event",
        header: "Event",
        kind: "text",
        required: true,
        width: 34,
        hint: "The programme, conference or occasion.",
        example: "Keynote at FDP, EMRC Jodhpur",
      },
      {
        key: "date",
        header: "Date",
        kind: "date",
        required: true,
        width: 16,
        hint: "Like 15-03-2025. Only month and year show; any day in the month is fine.",
        example: new Date(Date.UTC(2026, 2, 15)),
      },
      { key: "venue", header: "Venue", kind: "text", width: 24, hint: "City or institution.", example: "Jodhpur" },
      {
        key: "description",
        header: "Description",
        kind: "long",
        width: 56,
        hint: "What the talk was about.",
        example: "How teachers can use AI tools to design learning activities, with live examples.",
      },
      { key: "slidesUrl", header: "Slides link", kind: "link", width: 36, hint: "Optional.", example: "https://www.slideshare.net/example" },
      { key: "videoUrl", header: "Video link", kind: "link", width: 36, hint: "A YouTube link plays on the talk's page.", example: "https://youtu.be/abc123" },
    ],
  },
  {
    collection: "research",
    name: "Research",
    where: "EdTech Lab → Research",
    columns: [
      {
        key: "title",
        header: "Title",
        kind: "text",
        required: true,
        width: 40,
        hint: "The paper's title.",
        example: "Gamified practice using LCM-Wordle for engaging MOOC learners",
      },
      {
        key: "authors",
        header: "Authors",
        kind: "list",
        width: 30,
        hint: `In the order they appear on the paper. ${LIST_HINT}`,
        example: "Sahasrabudhe, S.; Murthy, S.",
      },
      { key: "journal", header: "Journal or conference", kind: "text", required: true, width: 28, hint: "Where it appeared.", example: "T4E 2024, Springer" },
      { key: "year", header: "Year", kind: "year", required: true, width: 13, hint: "Like 2024.", example: 2024 },
      {
        key: "status",
        header: "Status",
        kind: "choice",
        width: 18,
        hint: "Pick from the list. Empty means Published paper.",
        example: "Published paper",
        choices: [
          { value: "published", label: "Published paper" },
          { value: "in-progress", label: "In progress" },
          { value: "funded", label: "Funded project" },
        ],
      },
      { key: "fundingSource", header: "Funded by", kind: "text", width: 18, hint: "For funded projects.", example: "ICSSR" },
      {
        key: "abstract",
        header: "Abstract",
        kind: "long",
        width: 56,
        hint: "A short summary.",
        example: "We studied how a word game for practising key terms affects engagement in a MOOC.",
      },
      { key: "pdfUrl", header: "PDF or web link", kind: "link", width: 36, hint: "Optional.", example: "https://example.com/paper.pdf" },
      { key: "doi", header: "DOI", kind: "text", width: 24, hint: "Optional.", example: "10.1007/978-3-031-00000-0" },
      { key: "tags", header: "Tags", kind: "list", width: 22, hint: `Shown as #tags. ${LIST_HINT}`, example: "Conference; MOOC" },
    ],
  },
  {
    collection: "courses",
    name: "Courses",
    where: "Global Classroom → MOOCs",
    columns: [
      { key: "title", header: "Course title", kind: "text", required: true, width: 36, hint: "As it is listed on the platform.", example: "Designing Learner Centric MOOCs" },
      {
        key: "platform",
        header: "Platform",
        kind: "choice",
        required: true,
        width: 18,
        hint: "Pick from the list.",
        example: "NPTEL",
        choices: [
          { value: "NPTEL", label: "NPTEL" },
          { value: "SWAYAM", label: "SWAYAM" },
          { value: "IITBombayX", label: "IITBombayX" },
          { value: "edX", label: "edX" },
          { value: "other", label: "Other / in person" },
        ],
      },
      { key: "enrollments", header: "Learners enrolled", kind: "number", width: 14, hint: "A rough total is fine. Empty hides it.", example: 12000 },
      { key: "url", header: "Link to the course", kind: "link", width: 36, hint: "Where people can join or watch it.", example: "https://onlinecourses.nptel.ac.in/example" },
      {
        key: "description",
        header: "Description",
        kind: "long",
        required: true,
        width: 56,
        hint: "When and where it ran, and what learners do in it.",
        example: "An NPTEL course for teachers on designing MOOCs around how learners learn.",
      },
      { key: "thumbnail", header: "Course picture (link)", kind: "image", width: 40, hint: "A slide or banner from the course.", example: "https://example.com/course-banner.jpg" },
    ],
  },
  {
    collection: "testimonials",
    name: "Testimonials",
    where: "Global Classroom → Learner Voices",
    columns: [
      {
        key: "content",
        header: "What they said",
        kind: "long",
        required: true,
        width: 56,
        hint: "Their words, as they wrote them. A few sentences.",
        example: "The course changed how I plan my lessons. The activities were practical and easy to try in class.",
      },
      { key: "name", header: "Their name", kind: "text", required: true, width: 22, hint: "", example: "Priya Sharma" },
      { key: "role", header: "Who they are", kind: "text", required: true, width: 26, hint: "Their role, or the course they took.", example: "Teacher, NPTEL learner" },
      { key: "rating", header: "Rating", kind: "rating", width: 12, hint: "1 to 5 stars.", example: 5 },
    ],
  },
];

// ---------------------------------------------------------------- uploads

/** One row's cells, by column key, as plain JSON (dates as ISO strings). */
export type RawRow = Record<string, string | number | null>;

/** A row of an uploaded sheet, after checking. */
export interface CheckedSheetRow {
  row: number;
  raw: RawRow;
  label: string;
  /** The row can't be imported until these are fixed. */
  errors: string[];
  /** The row can be imported, but these are worth knowing. */
  warnings: string[];
  /** An item already in the admin with the same title. */
  existing?: { id: string; label: string; published: boolean };
}

export interface CheckedSheet {
  tabs: { collection: Tab["collection"]; name: string; error?: string; rows: CheckedSheetRow[] }[];
  /** Tabs that aren't part of the template. */
  ignored: string[];
}

/** What happened to one row on import. */
export interface ImportedRow {
  row: number;
  status: "added" | "updated" | "skipped" | "failed";
  message?: string;
  /** Pictures that couldn't be copied, and why. */
  warnings: string[];
}
