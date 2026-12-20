"use client";

// The admin's front page: what needs attention, quick ways to add things, and
// a map of which screen changes which part of the site.
import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, Inbox, PenLine, Plus } from "lucide-react";
import { useAdminStats } from "@/components/admin/AdminShell";
import { ADMIN_SCREENS } from "@/components/admin/nav";
import { AdminPageHeader, Panel } from "@/components/admin/kit/layout";
import { Bone, Loading } from "@/components/admin/kit/skeletons";

const SITE_MAP: { page: string; href: string; edits: { label: string; href: string }[] }[] = [
  { page: "Home", href: "/", edits: [{ label: "Home traits", href: "/admin/traits" }, { label: "Profile (name, intro, numbers)", href: "/admin/settings" }, { label: "Page text → Home", href: "/admin/page-text?page=home" }] },
  { page: "Visual Narrative", href: "/visual-narrative", edits: [{ label: "Films", href: "/admin/films" }, { label: "Projects", href: "/admin/projects" }, { label: "Page text", href: "/admin/page-text?page=visual-narrative" }] },
  { page: "EdTech Lab", href: "/edtech-lab", edits: [{ label: "Research papers", href: "/admin/research" }, { label: "Page text (LCM, Society, workshops)", href: "/admin/page-text?page=edtech-lab" }] },
  { page: "Global Classroom", href: "/global-classroom", edits: [{ label: "Courses", href: "/admin/courses" }, { label: "Testimonials", href: "/admin/testimonials" }, { label: "Page text", href: "/admin/page-text?page=global-classroom" }] },
  { page: "Interdisciplinary", href: "/interdisciplinary", edits: [{ label: "Talks", href: "/admin/talks" }, { label: "Page text (percussion, intersections)", href: "/admin/page-text?page=interdisciplinary" }] },
  { page: "Blog", href: "/blog", edits: [{ label: "Posts come from WordPress by themselves", href: "" }, { label: "Page text", href: "/admin/page-text?page=blog" }] },
  { page: "About", href: "/about", edits: [{ label: "Profile (bio, photo, CV, scholars)", href: "/admin/settings" }, { label: "Page text (journey, awards, projects)", href: "/admin/page-text?page=about" }] },
  { page: "Menu & footer", href: "/", edits: [{ label: "Menu", href: "/admin/navigation" }, { label: "Contact & social links", href: "/admin/settings#contact" }] },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function AdminDashboard() {
  const { stats } = useAdminStats();
  const counts = stats?.counts ?? {};
  const totalItems = Object.values(counts).reduce((n, c) => n + c.total, 0);
  const totalDrafts = Object.values(counts).reduce((n, c) => n + c.drafts, 0);
  const unread = stats?.unreadMessages ?? 0;
  const addable = ADMIN_SCREENS.filter((s) => s.noun);
  const withDrafts = addable.filter((s) => s.countKey && (counts[s.countKey]?.drafts ?? 0) > 0);

  const tiles = [
    { label: "Unread messages", value: unread, icon: Inbox, href: "/admin/messages", note: unread ? "Reply from the Messages screen" : "Inbox is clear" },
    { label: "Drafts not on the site yet", value: totalDrafts, icon: PenLine, href: withDrafts[0]?.href, note: totalDrafts ? "Review and switch them to Live" : "Nothing waiting" },
    { label: "Items on the site", value: totalItems - totalDrafts, icon: CheckCircle2, href: undefined, note: `${totalItems} in total` },
  ];

  return (
    <div>
      <AdminPageHeader
        group={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        title={`${greeting()}, Sameer`}
        description="Everything on the website is edited from here. Pick what you want to change on the left, or start with one of the shortcuts below."
      />

      {/* At a glance */}
      <div className="mb-10 grid grid-cols-3 gap-2.5 sm:gap-5">
        {tiles.map((tile, i) => {
          const Icon = tile.icon;
          const body = (
            <>
              <span aria-hidden className="tape -top-3 left-4 w-10 sm:left-6 sm:w-14" style={{ rotate: `${[-4, 3, -2][i]}deg` }} />
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs leading-snug text-muted sm:text-sm">{tile.label}</p>
                <Icon className="hidden size-5 shrink-0 text-accent sm:block" />
              </div>
              <p className="mt-2 font-heading text-3xl leading-none font-bold text-heading tabular-nums sm:mt-3 sm:text-5xl">{stats ? tile.value : <Bone className="h-8 w-12 sm:h-12 sm:w-20" />}</p>
              {stats ? (
                <p className="mt-3 hidden items-center gap-1 text-xs text-muted sm:flex">
                  {tile.note}
                  {tile.href && <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />}
                </p>
              ) : (
                <Bone className="mt-3.5 hidden h-3 w-32 sm:block" />
              )}
            </>
          );
          const cls =
            "group relative block rounded-xl border border-ink/10 bg-paper p-3.5 shadow-[0_8px_24px_var(--shadow-color)] transition-transform outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5";
          return tile.href ? (
            <Link key={tile.label} href={tile.href} className={`${cls} hover:-translate-y-0.5`}>
              {body}
            </Link>
          ) : (
            <div key={tile.label} className={cls}>
              {body}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-8">
          {/* Add something */}
          <Panel title="Add something new" description="Opens an empty form. Fill in the fields marked *, then save.">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {addable.map((s) => {
                const Icon = s.icon;
                return (
                  <Link
                    key={s.href}
                    href={`${s.href}?new=1`}
                    className="group flex items-center gap-3 rounded-lg border border-ink/10 bg-surface px-3 py-2.5 transition-colors hover:border-accent/50 hover:bg-accent/5"
                  >
                    <span className="grid size-9 place-items-center rounded-md bg-accent/10 text-accent">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium group-hover:text-accent">Add a {s.noun}</span>
                      <span className="block truncate text-xs text-muted">{s.description}</span>
                    </span>
                    <Plus className="size-4 text-muted group-hover:text-accent" />
                  </Link>
                );
              })}
            </div>
          </Panel>

          {/* Site map */}
          <Panel title="Where to change what" description="Each page of the website, and the screens that edit it.">
            <ul className="divide-y divide-dashed divide-ink/15">
              {SITE_MAP.map((row) => (
                <li key={row.page} className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                  <Link href={row.href} target="_blank" className="inline-flex items-center gap-1.5 font-heading font-semibold text-heading hover:text-accent">
                    {row.page}
                    <ExternalLink className="size-3 text-muted" />
                  </Link>
                  <span className="flex flex-wrap gap-1.5">
                    {row.edits.map((e) =>
                      e.href ? (
                        <Link key={e.label} href={e.href} className="rounded-md border border-ink/10 bg-surface px-2 py-1 text-xs text-foreground/80 hover:border-accent/50 hover:text-accent">
                          {e.label}
                        </Link>
                      ) : (
                        <span key={e.label} className="px-1 py-1 text-xs text-muted italic">
                          {e.label}
                        </span>
                      ),
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-8">
          {/* Needs attention */}
          <Panel title="Needs attention" tape>
            {!stats ? (
              <Loading label="Checking…" className="space-y-2">
                <Bone className="h-11 w-full rounded-lg" />
                <Bone className="h-14 w-full rounded-lg" />
              </Loading>
            ) : unread === 0 && withDrafts.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-4" />
                All caught up. Nothing is waiting for you.
              </p>
            ) : (
              <ul className="space-y-2">
                {unread > 0 && (
                  <li>
                    <Link href="/admin/messages" className="flex items-center justify-between gap-3 rounded-lg bg-accent/10 px-3 py-2.5 text-sm hover:bg-accent/15">
                      <span className="flex items-center gap-2">
                        <Inbox className="size-4 text-accent" />
                        {unread} unread message{unread === 1 ? "" : "s"}
                      </span>
                      <ArrowRight className="size-4 text-accent" />
                    </Link>
                  </li>
                )}
                {withDrafts.map((s) => {
                  const n = counts[s.countKey!].drafts;
                  return (
                    <li key={s.href}>
                      <Link href={s.href} className="flex items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/8 px-3 py-2.5 text-sm hover:bg-amber-500/12">
                        <span>
                          {n} {s.noun}
                          {n === 1 ? "" : "s"} in draft
                          <span className="block text-xs text-muted">Not on the site until switched to Live</span>
                        </span>
                        <ArrowRight className="size-4 text-amber-700 dark:text-amber-400" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          {/* How it works */}
          <Panel title="How editing works">
            <ol className="space-y-3 text-sm leading-relaxed text-muted">
              {[
                ["Open a screen", "Each screen lists one kind of thing: films, talks, courses…"],
                ["Click a row to edit it", "A form opens on the right. Every field says what it is and where it shows."],
                ["Live or Draft", "Live items are on the website. Drafts are saved but hidden, until you switch them on."],
                ["Save", "Changes appear on the website within a few seconds. Use “View site” at the top to check."],
              ].map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink font-mono text-xs text-background">{i + 1}</span>
                  <span>
                    <span className="font-medium text-foreground">{title}.</span> {text}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </div>
  );
}
