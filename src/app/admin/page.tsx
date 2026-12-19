"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Film,
  Box,
  BookOpen,
  FileText,
  MessageSquare,
  Mic,
  Inbox,
  Files,
  Type,
  Download,
  PenLine,
} from "lucide-react";
import Link from "next/link";

type Counts = Record<string, { total: number; drafts: number }>;

const contentCards = [
  { key: "pages", label: "Pages", href: "/admin/pages", icon: Files, color: "from-sky-500 to-cyan-600" },
  { key: "films", label: "Films", href: "/admin/films", icon: Film, color: "from-rose-500 to-pink-600" },
  { key: "projects", label: "Projects", href: "/admin/projects", icon: Box, color: "from-blue-500 to-indigo-600" },
  { key: "courses", label: "Courses", href: "/admin/courses", icon: BookOpen, color: "from-emerald-500 to-teal-600" },
  { key: "research", label: "Research", href: "/admin/research", icon: FileText, color: "from-purple-500 to-violet-600" },
  { key: "testimonials", label: "Testimonials", href: "/admin/testimonials", icon: MessageSquare, color: "from-amber-500 to-orange-600" },
  { key: "talks", label: "Talks", href: "/admin/talks", icon: Mic, color: "from-cyan-500 to-blue-600" },
];

const shortcuts = [
  { label: "Messages", href: "/admin/messages", icon: Inbox, description: "From the contact form" },
  { label: "Page Text", href: "/admin/page-text", icon: Type, description: "Headings, intros, timeline, cards" },
  { label: "Import", href: "/admin/import", icon: Download, description: "Pages from WordPress, sample content" },
];

export default function AdminDashboard() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setCounts(data.counts);
        setUnread(data.unreadMessages);
      });
  }, []);

  const totals = counts ? Object.values(counts) : [];
  const totalItems = totals.reduce((sum, c) => sum + c.total, 0);
  const totalDrafts = totals.reduce((sum, c) => sum + c.drafts, 0);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-heading font-bold mb-1">Dashboard</h1>
        <p className="text-sm text-muted font-body">
          Welcome back, Sameer Sir. Everything on the site is edited from here.
        </p>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Content items", value: counts ? totalItems : "–", icon: Files, href: undefined },
          { label: "Drafts waiting for review", value: counts ? totalDrafts : "–", icon: PenLine, href: undefined },
          { label: "Unread messages", value: counts ? unread : "–", icon: Inbox, href: "/admin/messages" },
        ].map((stat, i) => {
          const Icon = stat.icon;
          const body = (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-heading font-bold">{stat.value}</p>
                <p className="text-xs text-muted font-body">{stat.label}</p>
              </div>
            </div>
          );
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              {stat.href ? (
                <Link href={stat.href} className="glass-card p-4 block">
                  {body}
                </Link>
              ) : (
                <div className="glass-card p-4">{body}</div>
              )}
            </motion.div>
          );
        })}
      </div>

      <h2 className="text-lg font-heading font-semibold mb-4">Manage Content</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {contentCards.map((card, i) => {
          const Icon = card.icon;
          const c = counts?.[card.key];
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
            >
              <Link href={card.href} className="glass-card p-5 flex items-center gap-4 group">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-heading font-semibold group-hover:text-accent transition-colors">{card.label}</p>
                  <p className="text-xs text-muted font-body">
                    {c ? `${c.total} item${c.total === 1 ? "" : "s"}${c.drafts ? ` · ${c.drafts} draft${c.drafts === 1 ? "" : "s"}` : ""}` : "…"}
                  </p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <h2 className="text-lg font-heading font-semibold mb-4">More</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {shortcuts.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.href} href={s.href} className="glass-card p-5 flex items-center gap-4 group">
              <Icon className="w-6 h-6 text-accent" />
              <div>
                <p className="font-heading font-semibold group-hover:text-accent transition-colors">{s.label}</p>
                <p className="text-xs text-muted font-body">{s.description}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
