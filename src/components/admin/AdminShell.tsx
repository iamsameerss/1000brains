"use client";

// The admin's frame in the studio style: a paper sidebar with the screens
// grouped by what they change, a top bar with where you are and a link to the
// site, and the feedback (toasts, confirm dialog) every screen uses.
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Brain, ExternalLink, LogOut, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { FeedbackProvider } from "@/components/admin/kit/feedback";
import { ADMIN_GROUPS, screenFor } from "@/components/admin/nav";

// ---------- Counts shared by the sidebar, the dashboard and the lists ----------
export interface AdminStats {
  counts: Record<string, { total: number; drafts: number }>;
  unreadMessages: number;
}
const StatsContext = createContext<{ stats: AdminStats | null; refresh: () => void }>({ stats: null, refresh: () => {} });
export const useAdminStats = () => useContext(StatsContext);

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="logo-blot grid size-10 place-items-center bg-accent text-white shadow-md">
        <Brain className="size-5" />
      </span>
      <span>
        <span className="block font-heading text-lg leading-none font-bold text-heading">1000brains</span>
        <span className="mt-1 block font-mono text-[0.6rem] tracking-[0.25em] text-muted uppercase">Studio admin</span>
      </span>
    </Link>
  );
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { stats } = useAdminStats();
  const current = screenFor(pathname);

  return (
    <nav aria-label="Admin" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {ADMIN_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-1.5 px-3 font-mono text-[0.6rem] tracking-[0.22em] text-muted uppercase">{group.label}</p>
          <ul className="space-y-0.5">
            {group.screens.map((screen) => {
              const Icon = screen.icon;
              const active = current?.href === screen.href;
              const drafts = screen.countKey ? stats?.counts[screen.countKey]?.drafts ?? 0 : 0;
              const unread = screen.href === "/admin/messages" ? stats?.unreadMessages ?? 0 : 0;
              return (
                <li key={screen.href}>
                  <Link
                    href={screen.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    title={screen.description}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "bg-ink font-medium text-background" : "text-foreground/75 hover:bg-ink/5 hover:text-foreground",
                    )}
                  >
                    <Icon className={cn("size-4 shrink-0", active ? "text-accent-light" : "text-muted group-hover:text-accent")} />
                    <span className="flex-1 truncate">{screen.label}</span>
                    {unread > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[0.65rem] font-bold text-white" aria-label={`${unread} unread`}>
                        {unread}
                      </span>
                    )}
                    {drafts > 0 && (
                      <span
                        className={cn("font-mono text-[0.6rem] tracking-wide", active ? "text-amber-300" : "text-amber-700 dark:text-amber-400")}
                        title={`${drafts} draft${drafts === 1 ? "" : "s"}`}
                      >
                        {drafts} draft{drafts === 1 ? "" : "s"}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="space-y-0.5 border-t border-dashed border-ink/15 p-2.5">
      <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground/75 hover:bg-ink/5 hover:text-foreground">
        <ExternalLink className="size-4 text-muted" />
        Open the website
      </Link>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-500/10 dark:text-red-400"
      >
        <LogOut className="size-4" />
        Sign out
      </button>
    </div>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const current = screenFor(pathname);

  const refresh = useCallback(() => {
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && setStats(data))
      .catch(() => {});
  }, []);
  useEffect(refresh, [refresh, pathname]);

  const email = session?.user?.email ?? "";

  return (
    <StatsContext.Provider value={{ stats, refresh }}>
      <FeedbackProvider>
        <div className="min-h-screen bg-background">
          {/* Sidebar on large screens */}
          <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-ink/10 bg-paper lg:flex">
            <div className="border-b border-dashed border-ink/15 px-6 py-4">
              <Brand />
            </div>
            <SidebarNav />
            <SidebarFooter />
          </aside>

          <div className="lg:pl-72">
            {/* Top bar */}
            <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink/10 bg-background/85 px-4 backdrop-blur-xl md:px-8">
              <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open the admin menu">
                    <Menu className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 gap-0 bg-paper p-0">
                  <SheetTitle className="sr-only">Admin menu</SheetTitle>
                  <SheetDescription className="sr-only">Screens of the admin</SheetDescription>
                  <div className="border-b border-dashed border-ink/15 px-6 py-5">
                    <Brand />
                  </div>
                  <SidebarNav onNavigate={() => setMenuOpen(false)} />
                  <SidebarFooter />
                </SheetContent>
              </Sheet>

              <p className="min-w-0 truncate text-sm">
                <span className="text-muted">{current?.group ?? "Admin"}</span>
                {current && current.href !== "/admin" && (
                  <>
                    <span className="mx-2 text-muted/50">/</span>
                    <span className="font-medium">{current.label}</span>
                  </>
                )}
              </p>

              <div className="ml-auto flex items-center gap-1.5">
                <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                  <Link href="/" target="_blank">
                    <ExternalLink />
                    View site
                  </Link>
                </Button>
                <ThemeSwitch />
                {email && (
                  <span title={email} className="grid size-8 place-items-center rounded-full bg-primary font-heading text-sm font-bold text-white uppercase dark:text-background">
                    {email[0]}
                  </span>
                )}
              </div>
            </header>

            <main className="relative">
              <div aria-hidden className="bg-graph mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-80 opacity-50" />
              <div className="relative mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">{children}</div>
            </main>
          </div>
        </div>
      </FeedbackProvider>
    </StatsContext.Provider>
  );
}
