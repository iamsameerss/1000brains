/* ============================================
   1000brains Portfolio — Shared TypeScript Types
   ============================================ */

// ---------- Film ----------
export interface IFilm {
  _id?: string;
  title: string;
  /** URL slug, made from the title when first saved. */
  slug?: string;
  subtitle: string;
  description: string;
  category: "documentary" | "educational" | "short";
  thumbnail: string;
  videoUrl?: string;
  awards: string[];
  year?: number;
  featured: boolean;
  order: number;
  published?: boolean;
  createdAt: Date;
}

// ---------- Project (3D / Calligraphy / Design) ----------
export interface IProject {
  _id?: string;
  title: string;
  /** URL slug, made from the title when first saved. */
  slug?: string;
  description: string;
  category: "3d-visualization" | "calligraphy" | "design";
  images: string[];
  tools: string[];
  featured: boolean;
  order: number;
  published?: boolean;
  createdAt: Date;
}

// ---------- Course (MOOCs) ----------
export interface ICourse {
  _id?: string;
  title: string;
  /** URL slug, made from the title when first saved. */
  slug?: string;
  platform: "SWAYAM" | "NPTEL" | "IITBombayX" | "edX" | "other";
  enrollments: number;
  description: string;
  url: string;
  thumbnail: string;
  featured: boolean;
  order: number;
  published?: boolean;
  createdAt: Date;
}

// ---------- Research ----------
export interface IResearch {
  _id?: string;
  title: string;
  /** URL slug, made from the title when first saved. */
  slug?: string;
  authors: string[];
  journal: string;
  year: number;
  abstract: string;
  doi?: string;
  pdfUrl?: string;
  tags: string[];
  status: "published" | "in-progress" | "funded";
  fundingSource?: string;
  published?: boolean;
  createdAt: Date;
}

// ---------- Testimonial ----------
export interface ITestimonial {
  _id?: string;
  name: string;
  role: string;
  content: string;
  avatar?: string;
  rating?: number;
  courseName?: string;
  featured: boolean;
  published?: boolean;
  createdAt: Date;
}

// ---------- Talk (Speaking Events / Workshops) ----------
export interface ITalk {
  _id?: string;
  title: string;
  /** URL slug, made from the title when first saved. */
  slug?: string;
  type: "keynote" | "workshop" | "panel" | "guest-lecture";
  event: string;
  venue: string;
  date: Date;
  description: string;
  slidesUrl?: string;
  videoUrl?: string;
  featured: boolean;
  published?: boolean;
  createdAt: Date;
}

// ---------- Site Settings (Singleton) ----------
export interface ISiteSettings {
  _id?: string;
  bio: string;
  tagline: string;
  profileImage: string;
  heroTitle?: string;
  heroSubtitle?: string;
  logoText?: string;
  stats: {
    learners: number;
    blogVisits: number;
    yearsExperience: number;
    phdScholars: number;
  };
  socialLinks: {
    linkedin?: string;
    twitter?: string;
    youtube?: string;
    blog?: string;
    email: string;
    gmail?: string;
    facebook?: string;
    instagram?: string;
    scholar?: string;
  };
  cvUrl: string;
  phdScholars: Array<{
    name: string;
    institution: string;
    topic?: string;
  }>;
}

// ---------- Dynamic CMS Models ----------
export interface ITrait {
  _id?: string;
  id?: number; // legacy fallback
  name: string;
  description: string;
  icon: string; // Lucide icon name
  targetUrl?: string;
  order?: number;
}

export interface INavigationItem {
  _id?: string;
  label: string;
  href: string;
  order: number;
  active: boolean;
}


export const TRAITS: ITrait[] = [
  { id: 1, name: "Designer", description: "Visual/spatial design, BFA background", icon: "Palette" },
  { id: 2, name: "Film-maker", description: "Award-nominated documentary & educational films", icon: "Film" },
  { id: 3, name: "Animator", description: "3D visualization, ZICA-trained", icon: "Box" },
  { id: 4, name: "EdTech Researcher", description: "ICSSR-funded research, augmented podcasts", icon: "FlaskConical" },
  { id: 5, name: "Professor", description: "Professor of Practice in Design at IIT Gandhinagar", icon: "GraduationCap" },
  { id: 6, name: "Blogger", description: "1000 Brains blog, stories and ideas since the beginning", icon: "PenTool" },
  { id: 7, name: "Speaker", description: "Design thinking keynotes & workshops", icon: "Mic" },
  { id: 8, name: "Percussionist", description: "Rhythmic patterns intersecting design", icon: "Music" },
  { id: 9, name: "Ideator", description: "Creative chaos and concept ideation", icon: "Lightbulb" },
  { id: 10, name: "Calligrapher", description: "Fine arts & lettering", icon: "Brush" },
];

// ---------- WordPress Blog Post ----------
export interface IWordPressPost {
  id: number;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  date: string;
  link: string;
  _embedded?: {
    "wp:featuredmedia"?: Array<{ source_url: string }>;
  };
}

// ---------- Navigation ----------
export interface INavItem {
  label: string;
  href: string;
}

/** The menu when none is saved, by what visitors want. No Home link: the logo goes there. */
export const NAV_ITEMS: INavItem[] = [
  { label: "Create", href: "/visual-narrative" },
  { label: "Teach", href: "/global-classroom" },
  { label: "Research", href: "/edtech-lab" },
  { label: "Rhythm and Words", href: "/interdisciplinary" },
  { label: "Journal", href: "/blog" },
  { label: "About", href: "/about" },
];

/** A few words under each menu label saying what the page holds. Links without one show the label alone. */
export const NAV_HINTS: Record<string, string> = {
  "/": "start here",
  "/visual-narrative": "films, design, 3D",
  "/global-classroom": "courses, talks",
  "/edtech-lab": "papers, scholars",
  "/interdisciplinary": "tabla, ideas, writing",
  "/blog": "stories",
  "/about": "bio, contact",
};

// ---------- Serialized documents ----------
/**
 * A document as server components hand it to client components: passed
 * through JSON, so Date fields arrive as ISO strings.
 */
export type Serialized<T> = {
  [K in keyof T]: T[K] extends Date
    ? string
    : T[K] extends Date | undefined
      ? string | undefined
      : T[K];
};

// ---------- Contact Message ----------
export interface IContactMessage {
  _id?: string;
  name: string;
  email: string;
  /** Empty on messages sent before the form had a subject field. */
  subject?: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

// ---------- Blog post ----------
export interface IPost {
  _id?: string;
  title: string;
  slug?: string;
  excerpt?: string;
  content: string;
  date: Date;
  coverImage?: string;
  published: boolean;
  /** Set when the post was imported from WordPress. */
  source?: { wpId?: number; link?: string };
  createdAt: Date;
  updatedAt?: Date;
}

// ---------- Page (rich content page, e.g. imported from WordPress) ----------
export interface IPage {
  _id?: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  published: boolean;
  /** Set when the page was imported from WordPress. */
  source?: { wpId?: number; link?: string };
  createdAt: Date;
  updatedAt?: Date;
}
