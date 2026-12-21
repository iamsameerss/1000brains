// The admin's screens, grouped by what they change on the site. Used by the
// sidebar and the dashboard, so both always agree.
import {
  BarChart3,
  BookOpen,
  Brain,
  Download,
  FileText,
  Files,
  Film,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  Menu,
  MessageSquareQuote,
  Mic,
  Palette,
  Type,
  UserCog,
} from "lucide-react";

export interface AdminScreen {
  label: string;
  href: string;
  icon: LucideIcon;
  /** One line on what is edited here. */
  description: string;
  /** Key in /api/admin/stats counts, for item and draft numbers. */
  countKey?: string;
  /** For "Add new" shortcuts: the noun of one item. */
  noun?: string;
}

export interface AdminGroup {
  label: string;
  screens: AdminScreen[];
}

export const ADMIN_GROUPS: AdminGroup[] = [
  {
    label: "Overview",
    screens: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard, description: "Where to start, and what needs attention" },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3, description: "Visitors, pages, where they came from and their devices" },
      { label: "Messages", href: "/admin/messages", icon: Inbox, description: "Sent through the contact form on the About page" },
    ],
  },
  {
    label: "Portfolio",
    screens: [
      { label: "Films", href: "/admin/films", icon: Film, description: "Films Archive on Visual Narrative", countKey: "films", noun: "film" },
      { label: "Projects", href: "/admin/projects", icon: Palette, description: "Design, 3D and calligraphy work", countKey: "projects", noun: "project" },
    ],
  },
  {
    label: "Teaching & research",
    screens: [
      { label: "Courses", href: "/admin/courses", icon: BookOpen, description: "MOOCs on the Global Classroom page", countKey: "courses", noun: "course" },
      { label: "Research papers", href: "/admin/research", icon: FileText, description: "Papers and projects on the EdTech Lab page", countKey: "research", noun: "paper" },
      { label: "Talks", href: "/admin/talks", icon: Mic, description: "Keynotes, workshops and lectures on Interdisciplinary", countKey: "talks", noun: "talk" },
      { label: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote, description: "Learner quotes on the Global Classroom page", countKey: "testimonials", noun: "testimonial" },
    ],
  },
  {
    label: "Site pages",
    screens: [
      { label: "Page text", href: "/admin/page-text", icon: Type, description: "Headings, introductions, timelines and cards on every page" },
      { label: "Extra pages", href: "/admin/pages", icon: Files, description: "Long pages of your own, such as Publications", countKey: "pages", noun: "page" },
      { label: "Menu", href: "/admin/navigation", icon: Menu, description: "The links in the top menu and the footer" },
      { label: "Home traits", href: "/admin/traits", icon: Brain, description: "The traits strip on the home page" },
    ],
  },
  {
    label: "Setup",
    screens: [
      { label: "Profile & settings", href: "/admin/settings", icon: UserCog, description: "Bio, photo, CV, numbers, scholars and contact links" },
      { label: "Import", href: "/admin/import", icon: Download, description: "Bring in pages from WordPress or sample content" },
    ],
  },
];

export const ADMIN_SCREENS = ADMIN_GROUPS.flatMap((g) => g.screens.map((s) => ({ ...s, group: g.label })));

/** The screen a path belongs to. */
export function screenFor(pathname: string) {
  return [...ADMIN_SCREENS]
    .sort((a, b) => b.href.length - a.href.length)
    .find((s) => (s.href === "/admin" ? pathname === "/admin" : pathname.startsWith(s.href)));
}
