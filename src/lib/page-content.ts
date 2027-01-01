/**
 * Editable text blocks of the public pages: headings, intros, timelines,
 * cards. This file is the single list of what the admin "Page Text" screen
 * shows, and the wording each block starts with until it is edited.
 *
 * Shared by server code (data loading, the API) and the admin UI, so it must
 * not import anything server-only.
 */

export interface BlockItem {
  title?: string;
  text?: string;
  meta?: string;
  icon?: string;
  link?: string;
}

export interface PageBlock {
  eyebrow?: string;
  title?: string;
  highlight?: string;
  subtitle?: string;
  /** Rich HTML from the editor. */
  body?: string;
  meta?: string;
  items?: BlockItem[];
}

export type PageBlocks = Record<string, PageBlock>;

export type BlockField = Exclude<keyof PageBlock, "items">;
export type ItemField = keyof BlockItem;

export interface BlockDef {
  key: string;
  label: string;
  help?: string;
  /** Which block fields the admin can edit, with their labels. */
  fields: Partial<Record<BlockField, string>>;
  items?: { label: string; fields: Partial<Record<ItemField, string>> };
  defaults: PageBlock;
}

export interface PageDef {
  key: string;
  label: string;
  path: string;
  blocks: BlockDef[];
}

const HEADING = { title: "Heading", highlight: "Highlighted words (shown in colour)", subtitle: "Subheading" } as const;
const HERO = { eyebrow: "Small label above the heading", ...HEADING, subtitle: "Introduction" } as const;

/** Icons an admin can pick for timeline entries and cards. */
export const ICON_NAMES = [
  "Award", "Trophy", "Star", "GraduationCap", "BookOpen", "Globe", "Compass", "MessageSquare",
  "Lightbulb", "RefreshCw", "Palette", "Sparkles", "Music", "Film", "FlaskConical", "Mic",
  "Users", "Brush", "Box", "PenTool", "Rocket", "Heart", "Briefcase", "Camera", "Target", "Layers",
] as const;

export const PAGE_DEFS: PageDef[] = [
  {
    key: "home",
    label: "Home",
    path: "/",
    blocks: [
      {
        key: "intro",
        label: "Introduction under the name",
        fields: { subtitle: "Introduction line" },
        defaults: { subtitle: "A designer who teaches, and a maker who never stopped learning." },
      },
      {
        key: "doors",
        label: "Four doors",
        help: "The four large cards under the introduction. Also the first column of links in the footer.",
        fields: HEADING,
        items: {
          label: "Door",
          fields: { title: "Title", text: "Description", meta: "Tags (comma separated)", link: "Link (e.g. /edtech-lab)", icon: "Icon" },
        },
        defaults: {
          title: "Where would you like to",
          highlight: "start?",
          subtitle: "Four doors into the studio",
          items: [
            { title: "See my work", text: "Films, animation, design and calligraphy", meta: "Designer, Film-maker, Animator, Calligrapher", link: "/visual-narrative", icon: "Film" },
            { title: "Learn with me", text: "Online courses, slides and workshops", meta: "Courses, Talks and slides, Workshops", link: "/global-classroom", icon: "GraduationCap" },
            { title: "Invite me to speak", text: "Keynotes, workshops, panels and guest lectures", meta: "AI in education, Learner-centric MOOCs, Animation and film", link: "/about#contact", icon: "Mic" },
            { title: "Read my stories", text: "What I am doing, seeing and thinking now", meta: "Travel, Teaching, Films, People", link: "/blog", icon: "PenTool" },
          ],
        },
      },
      {
        key: "latest",
        label: "Latest posts",
        help: "The three newest posts come from the WordPress blog automatically.",
        fields: HEADING,
        defaults: { title: "Latest from the", highlight: "Journal", subtitle: "What I have been up to" },
      },
      {
        key: "traits",
        label: "Traits section",
        help: "The traits themselves are edited under Home traits.",
        fields: HEADING,
        defaults: {
          title: "The",
          highlight: "10 Traits",
          subtitle: "A constellation of multidisciplinary talents unified into one creative digital identity",
        },
      },
      {
        key: "portfolio",
        label: "Portfolio cards (not shown now)",
        help: "The four doors took the place of these cards.",
        fields: HEADING,
        items: {
          label: "Card",
          fields: { title: "Title", text: "Description", meta: "Tags (comma separated)", link: "Link (e.g. /edtech-lab)", icon: "Icon" },
        },
        defaults: {
          title: "Explore the",
          highlight: "Portfolio",
          subtitle: "Four dimensions of a multidisciplinary creative practice",
          items: [
            { title: "Visual Narrative & Design", text: "Creating stories through visuals", meta: "Animator, Film-maker, Designer, Calligrapher", link: "/visual-narrative", icon: "Film" },
            { title: "EdTech & Pedagogy Lab", text: "Innovating education through technology", meta: "EdTech Researcher, Professor", link: "/edtech-lab", icon: "FlaskConical" },
            { title: "The Global Classroom", text: "Teaching the world, one learner at a time", meta: "Blogger, Professor, Speaker", link: "/global-classroom", icon: "Globe" },
            { title: "Interdisciplinary Expression", text: "Where art meets science", meta: "Percussionist, Ideator, Speaker, Designer", link: "/interdisciplinary", icon: "Sparkles" },
          ],
        },
      },
      {
        key: "impact",
        label: "Impact numbers",
        help: "The numbers themselves are edited under Profile & settings → Impact numbers.",
        fields: HEADING,
        defaults: {
          title: "Global",
          highlight: "Impact",
          subtitle: "Numbers that reflect a lifetime of creative and educational excellence",
        },
      },
    ],
  },
  {
    key: "visual-narrative",
    label: "Create",
    path: "/visual-narrative",
    blocks: [
      {
        key: "hero",
        label: "Page header",
        fields: HERO,
        defaults: {
          eyebrow: "Create · Designer · Film-maker · Animator · Calligrapher",
          title: "Visual Narrative",
          highlight: "& Design",
          subtitle:
            "Creating compelling stories through film, 3D visualization, and the timeless art of calligraphy — where every frame and stroke carries meaning.",
        },
      },
    ],
  },
  {
    key: "edtech-lab",
    label: "Research",
    path: "/edtech-lab",
    blocks: [
      {
        key: "hero",
        label: "Page header",
        fields: HERO,
        defaults: {
          eyebrow: "Research · EdTech Researcher",
          title: "EdTech & Pedagogy",
          highlight: "Lab",
          subtitle:
            "Innovating education through the Learner-Centric MOOC (LCM) framework, ICSSR-funded research, and leadership in the EdTech Society.",
        },
      },
      {
        key: "lcm",
        label: "LCM framework",
        fields: { ...HEADING, meta: "Label in the centre of the cycle" },
        items: { label: "Step", fields: { title: "Step name", text: "Description", icon: "Icon" } },
        defaults: {
          title: "The",
          highlight: "LCM Framework",
          subtitle: "A cyclical pedagogical model for learner-centric education",
          meta: "LCM Cycle",
          items: [
            { title: "Discovery", icon: "Compass", text: "Learners explore new concepts through curiosity-driven engagement with multimedia content and real-world problems." },
            { title: "Interaction", icon: "MessageSquare", text: "Collaborative dialogue, peer discussions, and teacher-guided conversations deepen understanding of concepts." },
            { title: "Creation", icon: "Lightbulb", text: "Learners synthesize knowledge by creating artifacts — projects, presentations, prototypes, or artworks." },
            { title: "Reflection", icon: "RefreshCw", text: "Critical self-assessment and metacognitive practice that feeds into the next discovery cycle." },
          ],
        },
      },
      {
        key: "society",
        label: "EdTech Society",
        fields: { title: "Heading", body: "Text" },
        defaults: {
          title: "EdTech Society",
          body: "<p>Leading institutional efforts to integrate technology into pedagogy. The EdTech Society fosters innovation in teaching methodologies, promotes best practices in digital education, and builds a community of forward-thinking educators committed to transforming learning experiences.</p>",
        },
      },
      {
        key: "workshops",
        label: "Active Learning workshops",
        help: "Shown on the Teach page. Hidden on the site until it has an introduction or at least one workshop.",
        fields: { ...HEADING, body: "Introduction" },
        items: {
          label: "Workshop",
          fields: { title: "Workshop name", meta: "Format / duration", text: "Description", icon: "Icon", link: "Link (optional)" },
        },
        defaults: { title: "Active Learning", highlight: "Workshops", subtitle: "Faculty development workshops on learner-centred teaching", items: [] },
      },
      {
        key: "research",
        label: "Research section",
        help: "Papers are edited under Research papers.",
        fields: HEADING,
        defaults: { title: "Live Research", highlight: "Feed", subtitle: "Latest publications, funded projects, and ongoing research" },
      },
    ],
  },
  {
    key: "global-classroom",
    label: "Teach",
    path: "/global-classroom",
    blocks: [
      {
        key: "hero",
        label: "Page header",
        fields: HERO,
        defaults: {
          eyebrow: "Teach · Professor · Speaker",
          title: "The Global",
          highlight: "Classroom",
          subtitle:
            "Teaching the world one learner at a time — over 100,000 students reached through MOOCs on NPTEL, SWAYAM, IITBombayX, and edX.",
        },
      },
      {
        key: "courses",
        label: "Courses section",
        help: "Courses are edited under Courses.",
        fields: HEADING,
        defaults: { title: "MOOCs", highlight: "Hub", subtitle: "Courses that have reached learners across 50+ countries" },
      },
      {
        key: "testimonials",
        label: "Testimonials section",
        help: "Testimonials are edited under Testimonials.",
        fields: HEADING,
        defaults: { title: "Learner", highlight: "Voices", subtitle: "What students and educators say about the experience" },
      },
    ],
  },
  {
    key: "blog",
    label: "Journal",
    path: "/blog",
    blocks: [
      {
        key: "hero",
        label: "Page header",
        help: "Posts come from the WordPress blog automatically.",
        fields: HERO,
        defaults: {
          eyebrow: "1000 Brains",
          title: "The",
          highlight: "Journal",
          subtitle: "Thoughts, reflections and stories on learning, design, films and everything in between.",
        },
      },
    ],
  },
  {
    key: "interdisciplinary",
    label: "Rhythm and Words",
    path: "/interdisciplinary",
    blocks: [
      {
        key: "hero",
        label: "Page header",
        fields: HERO,
        defaults: {
          eyebrow: "Percussionist · Blogger · Ideator",
          title: "Rhythm",
          highlight: "and Words",
          subtitle: "Where art meets science, rhythm meets design, and creative chaos becomes structured innovation.",
        },
      },
      {
        key: "percussion",
        label: "The Percussionist & Ideator",
        fields: { ...HEADING, meta: "Card heading", body: "Card text" },
        defaults: {
          title: "The Percussionist",
          highlight: "& Ideator",
          subtitle: "Rhythm and creativity — two forces that drive innovation",
          meta: "Rhythm Meets Design",
          body: "<p>The rhythmic patterns of percussion — tempo, repetition, syncopation, improvisation — mirror the creative design process. Just as a tabla player builds complexity from simple bols, a designer builds solutions from fundamental principles. This interdisciplinary lens fuels a unique approach to creative problem-solving and ideation.</p>",
        },
      },
      {
        key: "intersections",
        label: "Academic Intersection",
        fields: HEADING,
        items: { label: "Card", fields: { title: "Title", text: "Description", icon: "Icon" } },
        defaults: {
          title: "Academic",
          highlight: "Intersection",
          subtitle: "BFA + Technical Animation + HCI — a unique bridge across disciplines",
          items: [
            { title: "BFA → Technical Animation", icon: "Palette", text: "A Bachelor of Fine Arts foundation meets ZICA-trained 3D animation expertise — creating technically precise yet artistically compelling visual narratives." },
            { title: "Design × HCI Research", icon: "Sparkles", text: "Where visual design sensibility meets human-computer interaction research — crafting educational interfaces that are both beautiful and scientifically effective." },
            { title: "Percussion ∩ Ideation", icon: "Music", text: "Rhythmic patterns from tabla and percussion inform the ideation process — tempo, repetition, and improvisation as creative catalysts for design thinking." },
          ],
        },
      },
      {
        key: "writing",
        label: "Writing section",
        help: "The three newest posts come from the WordPress blog automatically.",
        fields: HEADING,
        defaults: { title: "The", highlight: "Writing", subtitle: "Stories and reflections, in English and Marathi" },
      },
      {
        key: "talks",
        label: "Talks section",
        help: "Shown on the Teach page. Talks are edited under Talks.",
        fields: HEADING,
        defaults: { title: "Speaking &", highlight: "Workshops", subtitle: "Design thinking keynotes, workshops, and guest lectures" },
      },
      {
        key: "archive",
        label: "Earlier presentations",
        help: "Shown below the talks on the Teach page. Hidden on the site while the list is empty.",
        fields: { title: "Heading", body: "List of presentations" },
        defaults: { title: "Earlier presentations", body: "" },
      },
    ],
  },
  {
    key: "about",
    label: "About",
    path: "/about",
    blocks: [
      {
        key: "hero",
        label: "Page header",
        help: "The biography, photo and CV are edited under Profile & settings.",
        fields: { eyebrow: HERO.eyebrow, title: HEADING.title, highlight: HEADING.highlight },
        defaults: { eyebrow: "Sameer Sahasrabudhe", title: "About", highlight: "Me" },
      },
      {
        key: "journey",
        label: "Journey timeline",
        help: "Keep the oldest first here and add new milestones at the end. The page shows the newest at the top.",
        fields: HEADING,
        items: { label: "Milestone", fields: { meta: "Year", title: "Milestone", icon: "Icon" } },
        defaults: {
          title: "The",
          highlight: "Journey",
          subtitle: "Key milestones in a career of creative excellence",
          items: [
            { meta: "2019", title: "edX Prize Finalist", icon: "Award" },
            { meta: "2020", title: "Professor of Practice, IIT Gandhinagar", icon: "GraduationCap" },
            { meta: "2021", title: "100,000+ MOOC Learners", icon: "Globe" },
            { meta: "2023", title: "ICSSR Funded Research", icon: "BookOpen" },
          ],
        },
      },
      {
        key: "recognitions",
        label: "Awards & recognition",
        help: "One card per group. Put each entry on its own line. Hidden on the site until it has a group.",
        fields: HEADING,
        items: { label: "Group", fields: { title: "Group name", icon: "Icon", text: "Entries (one per line)" } },
        defaults: {
          title: "Awards &",
          highlight: "Recognition",
          subtitle: "Awards, certifications, positions held, invited lectures and panels",
          items: [],
        },
      },
      {
        key: "scholars",
        label: "PhD scholars section",
        help: "Shown on the Research page. The scholars themselves are edited under Profile & settings → PhD scholars.",
        fields: HEADING,
        defaults: { title: "PhD", highlight: "Scholars", subtitle: "Guiding the next generation of researchers" },
      },
      {
        key: "projects",
        label: "Student projects",
        help: "Shown on the Teach page. Hidden on the site until it has at least one project.",
        fields: HEADING,
        items: {
          label: "Project",
          fields: { title: "Project title", meta: "Type and year (e.g. UG project · 2014)", text: "Students and description", link: "Link (optional)" },
        },
        defaults: { title: "Student", highlight: "Projects", subtitle: "Research, UG projects and internships I have guided", items: [] },
      },
      {
        key: "contact",
        label: "Contact section",
        fields: { ...HEADING, meta: "Location" },
        defaults: {
          title: "Get in",
          highlight: "Touch",
          subtitle: "Have a question, collaboration idea, or booking inquiry? Reach out.",
          meta: "IIT Gandhinagar, Gujarat",
        },
      },
    ],
  },
];

export function getPageDef(page: string): PageDef | undefined {
  return PAGE_DEFS.find((p) => p.key === page);
}

/**
 * The blocks of a page as they should be shown: what the admin saved, with
 * each field the admin never saved falling back to the starting wording.
 */
export function resolveBlocks(page: string, stored?: PageBlocks | null): PageBlocks {
  const def = getPageDef(page);
  if (!def) return {};
  const result: PageBlocks = {};
  for (const block of def.blocks) {
    result[block.key] = { ...block.defaults, ...(stored?.[block.key] ?? {}) };
  }
  return result;
}

/**
 * Keep only fields the page's definition allows, as trimmed strings, so
 * whatever the browser sends cannot add arbitrary data. Rich `body` fields are
 * passed through `cleanHtml` (the server-side sanitizer).
 */
export function pickBlocks(page: string, input: unknown, cleanHtml: (html: unknown) => string): PageBlocks | null {
  const def = getPageDef(page);
  if (!def || typeof input !== "object" || input === null) return null;
  const source = input as Record<string, Record<string, unknown>>;
  const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

  const result: PageBlocks = {};
  for (const block of def.blocks) {
    const raw = source[block.key];
    if (!raw || typeof raw !== "object") continue;
    const out: PageBlock = {};
    for (const field of Object.keys(block.fields) as BlockField[]) {
      if (!(field in raw)) continue;
      out[field] = field === "body" ? cleanHtml(raw[field]) : text(raw[field], 500);
    }
    if (block.items && Array.isArray(raw.items)) {
      const itemFields = Object.keys(block.items.fields) as ItemField[];
      out.items = raw.items.slice(0, 50).map((item: Record<string, unknown>) => {
        const clean: BlockItem = {};
        for (const field of itemFields) {
          if (field === "icon") {
            const icon = text(item?.icon, 40);
            if ((ICON_NAMES as readonly string[]).includes(icon)) clean.icon = icon;
          } else if (field === "link") {
            const link = text(item?.link, 500);
            // Site paths or web URLs only: this ends up in an href.
            if (/^\/(?!\/)/.test(link) || /^https?:\/\//i.test(link)) clean.link = link;
          } else {
            clean[field] = text(item?.[field], 1000);
          }
        }
        return clean;
      });
    }
    result[block.key] = out;
  }
  return result;
}
